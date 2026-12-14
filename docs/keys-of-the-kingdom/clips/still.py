#!/usr/bin/env python3
"""Makes one still picture with SimpliGen's local SDXL preset and copies it to the clips folder.

Usage: still.py NAME "PROMPT" [--seed N] [--aspect 16:9] [--negative "..."]
"""
import argparse, json, os, shutil, subprocess, sys, time

HOME = os.path.expanduser('~/sg')
WSL_WORK = '/mnt/c/Users/b2mus/.simpligen-agent/clips'
PROJECT = 'Keys of the Kingdom'


def api(method, route, body=None):
    args = [f'{HOME}/api.sh', method, route]
    if body is not None:
        path = f'{HOME}/request-{os.getpid()}.json'
        with open(path, 'w') as f:
            json.dump(body, f)
        args.append(path)
    out = subprocess.run(args, capture_output=True, text=True).stdout
    try:
        return json.loads(out)
    except ValueError:
        sys.exit(f'Unexpected reply to {method} {route}: {out[:400]}')


def log(*a):
    print(time.strftime('%H:%M:%S'), *a, flush=True)


ap = argparse.ArgumentParser()
ap.add_argument('name'); ap.add_argument('prompt')
ap.add_argument('--seed', type=int); ap.add_argument('--aspect', default='16:9'); ap.add_argument('--negative')
a = ap.parse_args()

options = {'aspectRatio': a.aspect}
if a.seed is not None:
    options['seed'] = a.seed
body = {'packId': 'local-core-pack', 'presetId': 'local-core-pack:sdxl-refiner', 'mediaType': 'image',
        'prompt': a.prompt, 'backend': 'local', 'project': PROJECT, 'options': options}
if a.negative:
    body['negativePrompt'] = a.negative
reply = api('POST', '/generate', body)
job_id = reply.get('jobId')
if not job_id:
    sys.exit(f'no job: {json.dumps(reply)[:400]}')
started = time.time()
while True:
    job = api('GET', f'/jobs/{job_id}').get('job') or {}
    if job.get('status') in ('completed', 'failed', 'cancelled'):
        break
    time.sleep(5)
if job.get('status') != 'completed':
    sys.exit(f"job {job.get('status')}: {json.dumps(job)[:400]}")
src = job['resultPath']
dst = f'{WSL_WORK}/{a.name}{os.path.splitext(src)[1]}'
shutil.copy('/mnt/' + src[0].lower() + src[2:].replace('\\', '/'), dst)
log(f'{a.name}: {int(time.time() - started)} s ->', dst)
