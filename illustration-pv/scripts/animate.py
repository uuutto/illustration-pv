"""Use a local animate-still split, a reviewed physics recipe or a verified loop in a new PV project."""
import argparse
import json
import os
from pathlib import Path
import subprocess
import sys
from datetime import datetime

def label(text):
    if not text or text in ('.','..') or any(ch in text for ch in '/\\:*?"<>|') or text.endswith((' ','.')):
        raise ValueError('Use a single, new folder name.')
    return text

def main():
    here=Path(__file__).resolve().parent
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('image',type=Path)
    parser.add_argument('--name',help='Name for the private See-through workspace')
    parser.add_argument('--lab',type=Path)
    parser.add_argument('--skill',type=Path,default=here.parent.parent/'animate-still')
    parser.add_argument('--project',default='pv-'+datetime.now().strftime('%Y%m%d-%H%M%S'))
    parser.add_argument('--brief',type=Path)
    parser.add_argument('--wind',type=float,default=1.0)
    source=parser.add_mutually_exclusive_group()
    source.add_argument('--recipe',type=Path,help='Reviewed local Python file for this image')
    source.add_argument('--run',help='Reuse a completed animate-still run in this workspace')
    argv=sys.argv[1:]
    pos=argv.index('--') if '--' in argv else len(argv)
    a=parser.parse_args(argv[:pos])
    args=argv[pos+1:]
    if any(v.split('=')[0] in ('--input','--demo','--plate','--cutout','--brief','--plan-only') for v in args):
        raise ValueError('Use only PV direction or music flags after --.')
    scripts=a.skill.resolve()/'scripts'
    if not (scripts/'split_layers.py').is_file():
        raise ValueError('Install animate-still or specify its skill folder with --skill.')
    sys.dont_write_bytecode=True
    sys.path.insert(0,str(scripts))
    from split_layers import lab_root, split, validate_project
    root=lab_root(a.lab)
    job=split(root,a.image.resolve(strict=True),a.name)
    meta=validate_project(job)
    if not (a.run or a.recipe):
        print('Split ready:',job/'split'/'source.psd')
        print('Inspect the masks and calibrate this image before choosing --recipe or --run.')
        return
    dest=job/label(a.project)
    if dest.exists() or dest.is_symlink():
        raise FileExistsError('Choose a new project name.')
    if a.recipe:
        run=label('motion-'+a.project)
        subprocess.run([sys.executable,str(scripts/'hybrid.py'),str(job),str(a.recipe.resolve(strict=True)),
                        '--lab',str(root),'--name',run,'--wind',str(a.wind),'--render'],check=True)
    else:
        run=label(a.run)
    folder=job/'runs'/run
    if folder.resolve().parent!=job/'runs' or folder.is_symlink():
        raise ValueError('Expected a run belonging to this split.')
    stats=json.loads((folder/'result.json').read_text(encoding='utf-8-sig'))
    if stats['source']!=meta['source_sha256'] or stats.get('loop_warnings'):
        raise ValueError('Wrong source or unresolved loop warnings.')
    cmd=['node',str(here/'create.mjs'),str(dest),'--input',str((folder/'loop.mp4').resolve(strict=True))]
    brief={}
    if a.brief:
        brief=json.loads(a.brief.read_text(encoding='utf-8-sig'))
        cmd+=['--brief',str(a.brief.resolve())]
    eye=stats.get('eye_roi')
    if eye and 'focus' not in brief and not any(x.split('=')[0]=='--focus' for x in args):
        x,y,w,h=eye
        width,height=stats['source_wh']
        cmd+=['--focus',f'{(x+w/2)/width:.5f},{(y+h/2)/height:.5f}']
    subprocess.run(cmd+args,check=True)
    report=dest/'director.json'
    data=json.loads(report.read_text(encoding='utf-8'))
    data['physics']={k:stats.get(k) for k in ('strands','wind','eye_roi','checked_eye_ticks','seconds','settled_error_px')}
    report.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')

if __name__=='__main__':
    if os.name=='nt':
        sys.stdout.reconfigure(encoding='utf-8')
    try:
        main()
    except (ValueError,OSError,KeyError,ImportError,subprocess.CalledProcessError) as exc:
        raise SystemExit(str(exc))
