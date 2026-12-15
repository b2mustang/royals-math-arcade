#!/usr/bin/env python3
"""Makes one story clip with SimpliGen's local Wan 2.2 picture-to-video preset.

Uploads the start frame, asks for the generation (SimpliGen may show an approval card),
waits for it, re-encodes the clip so every frame is a keyframe (instant seeking while
typing), and saves its last frame to start the next beat.

Usage: clip.py NAME START.png "PROMPT" [--seconds 5] [--seed N]
"""
import argparse, base64, json, os, subprocess, sys, time

HOME = os.path.expanduser('~/sg')
WIN_WORK = r'C:\Users\b2mus\.simpligen-agent'
WSL_WORK = '/mnt/c/Users/b2mus/.simpligen-agent'
FFMPEG = '/mnt/c/Users/b2mus/AppData/Local/Programs/simpligen/resources/app.asar.unpacked/node_modules/ffmpeg-static/ffmpeg.exe'
PROJECT = 'Keys of the Kingdom'


def api(method, route, body=None):
    args = [f'{HOME}/api.sh', method, route]
    if body is not None:
        path = f'{HOME}/request.json'
        with open(path, 'w') as f:
            json.dump(body, f)
        args.append(path)
    out = subprocess.run(args, capture_output=True, text=True).stdout
    try:
        return json.loads(out)
    except ValueError:
        sys.exit(f'Unexpected reply to {method} {route}: {out[:400]}')


def wsl_path(win):
    return '/mnt/' + win[0].lower() + win[2:].replace('\\', '/')


def ffmpeg(*args):
    subprocess.run([FFMPEG, '-hide_banner', '-loglevel', 'error', '-y', *args], check=True,
                   stdin=subprocess.DEVNULL, cwd='/mnt/c')


def log(*a):
    print(time.strftime('%H:%M:%S'), *a, flush=True)


ap = argparse.ArgumentParser()
ap.add_argument('name'); ap.add_argument('start'); ap.add_argument('prompt')
ap.add_argument('--seconds', type=int, default=5); ap.add_argument('--seed', type=int); ap.add_argument('--res', default='480p', choices=['480p', '720p', '1080p'])
a = ap.parse_args()

projects = api('GET', '/projects')
names = [p.get('name') for p in (projects.get('projects') if isinstance(projects, dict) else projects) or []]
if PROJECT not in names:
    log('creating project', api('POST', '/projects', {'name': PROJECT}))

with open(a.start, 'rb') as f:
    up = api('POST', '/uploads', {'filename': a.name + '-start.png', 'dataBase64': base64.b64encode(f.read()).decode()})
if 'handle' not in up:
    sys.exit(f'upload failed: {up}')
log('uploaded start frame')

options = {'resolution': a.res, 'aspectRatio': '16:9', 'durationSeconds': a.seconds}
if a.seed is not None:
    options['seed'] = a.seed
reply = api('POST', '/generate', {
    'packId': 'local-core-pack', 'presetId': 'local-core-pack:wan-2.2-i2v', 'mediaType': 'video',
    'prompt': a.prompt, 'image': up['handle'], 'backend': 'local', 'project': PROJECT, 'options': options})
log('generate reply:', json.dumps(reply)[:500])

job_id = reply.get('jobId')
proposal = reply.get('proposalId')
asked = time.time()
while not job_id and proposal:
    began = time.time()
    r = api('GET', f'/approvals/{proposal}/wait?timeoutSeconds=25')
    status = r.get('status')
    if time.time() - began < 1:
        time.sleep(1)  # a server that answers at once must not be hammered
    if status in ('pending', 'running'):
        if int(time.time() - asked) % 120 < 26:
            log('waiting for approval in SimpliGen...')
        continue
    log('approval:', json.dumps(r)[:400])
    if status != 'done':
        sys.exit(f'not approved: {status}')
    result = (r.get('result') or {}).get('json') or {}
    job_id = result.get('jobId')
    if not job_id:
        sys.exit(f'approved, but no job id in {json.dumps(r)[:400]}')
if not job_id:
    sys.exit('no job started')

started = time.time()
while True:
    job = api('GET', f'/jobs/{job_id}').get('job') or {}
    status = job.get('status')
    if status in ('completed', 'failed', 'cancelled'):
        break
    log(f'job {status}, {int(time.time() - started)} s', job.get('progress', ''))
    time.sleep(20)
if status != 'completed':
    sys.exit(f'job {status}: {json.dumps(job)[:600]}')
src = job.get('resultPath')
log(f'finished in {int(time.time() - started)} s:', src)

out_win = WIN_WORK + '\\clips\\' + a.name + '.mp4'
last_win = WIN_WORK + '\\clips\\' + a.name + '-last.png'
ffmpeg('-i', src, '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-g', '1', '-keyint_min', '1',
       '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out_win)
ffmpeg('-sseof', '-0.3', '-i', src, '-update', '1', last_win)
for p in (out_win, last_win):
    log('saved', wsl_path(p), os.path.getsize(wsl_path(p)), 'bytes')
