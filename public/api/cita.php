<?php
// Contact form. Receives JSON from BookingForm.tsx and emails it through Resend.
// Keys live outside the public folder, in rapido74-privado/config.php.
declare(strict_types=1);
ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

const PRIVADO = __DIR__ . '/../../rapido74-privado';

function responder(int $code, array $data): void {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function post(string $url, string $body, array $headers): array {
    $c = curl_init($url);
    curl_setopt_array($c, [CURLOPT_POST => true, CURLOPT_POSTFIELDS => $body, CURLOPT_HTTPHEADER => $headers, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 15]);
    $res = curl_exec($c);
    return [(int) curl_getinfo($c, CURLINFO_RESPONSE_CODE), $res === false ? curl_error($c) : (string) $res];
}

/** At most 5 requests per visitor every 10 minutes. Stores a hash, never the address. */
function demasiados(string $ip, string $sal): bool {
    $f = @fopen(PRIVADO . '/limite.json', 'c+');
    if (!$f) return false;
    flock($f, LOCK_EX);
    $desde = time() - 600;
    $todos = json_decode((string) stream_get_contents($f), true) ?: [];
    foreach ($todos as $k => $horas) {
        $todos[$k] = array_values(array_filter($horas, fn($h) => $h > $desde));
        if (!$todos[$k]) unset($todos[$k]);
    }
    $yo = hash_hmac('sha256', $ip, $sal);
    $todos[$yo][] = time();
    $n = count($todos[$yo]);
    ftruncate($f, 0);
    rewind($f);
    fwrite($f, (string) json_encode($todos));
    fclose($f);
    return $n > 5;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') responder(405, ['ok' => false, 'error' => 'Método no permitido.']);

$config = is_file(PRIVADO . '/config.php') ? require PRIVADO . '/config.php' : [];
$key = $config['RESEND_API_KEY'] ?? '';
$to = $config['CONTACT_TO_EMAIL'] ?? '';
if (!$key || !$to) {
    error_log('[cita] falta RESEND_API_KEY o CONTACT_TO_EMAIL en rapido74-privado/config.php');
    responder(503, ['ok' => false, 'error' => 'El formulario no está disponible. Llámanos, por favor.']);
}

$ip = $_SERVER['REMOTE_ADDR'] ?? '';
if (demasiados($ip, $key)) responder(429, ['ok' => false, 'error' => 'Demasiados intentos. Prueba en unos minutos o llámanos.']);

$b = json_decode((string) file_get_contents('php://input', false, null, 0, 20000), true);
if (!is_array($b)) responder(400, ['ok' => false, 'error' => 'Petición no válida.']);

// Bots fill the hidden field and submit instantly. Pretend it worked.
$t = is_numeric($b['t'] ?? null) ? (float) $b['t'] : 0;
if (!empty($b['web']) || ($t && microtime(true) * 1000 - $t < 2500)) responder(200, ['ok' => true]);

if (!empty($config['TURNSTILE_SECRET_KEY'])) {
    $token = $b['cf-turnstile-response'] ?? '';
    [, $r] = post('https://challenges.cloudflare.com/turnstile/v0/siteverify', http_build_query(['secret' => $config['TURNSTILE_SECRET_KEY'], 'response' => is_string($token) ? $token : '', 'remoteip' => $ip]), []);
    if ((json_decode($r, true)['success'] ?? false) !== true) responder(400, ['ok' => false, 'error' => 'No hemos podido verificar que eres una persona.']);
}

// Same rules as src/lib/schema.ts. Change both together.
$linea = fn(string $k): string => is_string($b[$k] ?? null) ? trim((string) preg_replace('/[\x00-\x1F\x7F]+/', ' ', $b[$k])) : '';
$largo = fn(string $s): int => preg_match_all('/./us', $s) ?: 0;
$d = ['nombre' => $linea('nombre'), 'telefono' => $linea('telefono'), 'coche' => $linea('coche'), 'servicio' => $linea('servicio')];
$mensaje = is_string($b['mensaje'] ?? null) ? trim($b['mensaje']) : '';

$errors = [];
if ($largo($d['nombre']) < 2) $errors['nombre'] = 'Escribe tu nombre';
elseif ($largo($d['nombre']) > 80) $errors['nombre'] = 'Demasiado largo';
if (!preg_match('/^(\+34|0034)?[\s.-]?[6789]\d{2}[\s.-]?\d{3}[\s.-]?\d{3}$/D', $d['telefono'])) $errors['telefono'] = 'Escribe un teléfono válido de España';
if ($largo($d['coche']) < 2) $errors['coche'] = 'Indica marca y modelo';
elseif ($largo($d['coche']) > 80) $errors['coche'] = 'Demasiado largo';
if ($largo($d['servicio']) < 2 || $largo($d['servicio']) > 60) $errors['servicio'] = 'Elige un servicio';
if ($largo($mensaje) > 600) $errors['mensaje'] = 'Máximo 600 caracteres';
if (($b['consentimiento'] ?? null) !== true) $errors['consentimiento'] = 'Necesitamos tu permiso para llamarte';
if ($errors) responder(422, ['ok' => false, 'errors' => $errors]);

[$code, $res] = post('https://api.resend.com/emails', (string) json_encode([
    'from' => ($config['CONTACT_FROM_EMAIL'] ?? '') ?: 'Rapido 74 <onboarding@resend.dev>',
    'to' => [$to],
    'subject' => "Nueva solicitud: {$d['servicio']} · {$d['coche']}",
    'text' => "Nombre: {$d['nombre']}\nTeléfono: {$d['telefono']}\nCoche: {$d['coche']}\nServicio: {$d['servicio']}\n\n$mensaje\n\n— Rapido 74 Taller",
]), ["Authorization: Bearer $key", 'Content-Type: application/json']);

if ($code < 200 || $code >= 300) {
    error_log("[cita] Resend $code: " . substr($res, 0, 300));
    responder(502, ['ok' => false, 'error' => 'No hemos podido enviar tu solicitud. Llámanos, por favor.']);
}
responder(200, ['ok' => true]);
