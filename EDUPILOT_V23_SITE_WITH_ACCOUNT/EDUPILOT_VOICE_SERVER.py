# -*- coding: utf-8 -*-
import http.server, socketserver, subprocess, tempfile, json, os
from pathlib import Path
BASE=Path(__file__).resolve().parent
ROOT=Path(r'G:\EDUPILOT_AUDIO')
WHISPER=ROOT/'Whisper'/'whisper-cpp-win32-x64-cpu.exe'
MODEL=ROOT/'Whisper_Model'/'ggml-small.bin'
PIPER=ROOT/'Piper'/'piper.exe'
VOICE=ROOT/'Piper_Voice'/'fa_IR-mana-medium.onnx'
PORT=8766
class Handler(http.server.SimpleHTTPRequestHandler):
 def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(BASE),**kwargs)
 def send_json(self,obj,code=200):
  b=json.dumps(obj,ensure_ascii=False).encode('utf-8');self.send_response(code);self.send_header('Content-Type','application/json; charset=utf-8');self.send_header('Content-Length',str(len(b)));self.end_headers();self.wfile.write(b)
 def do_POST(self):
  size=int(self.headers.get('Content-Length','0'));data=self.rfile.read(size)
  try:
   if self.path=='/transcribe':
    if not WHISPER.exists() or not MODEL.exists():return self.send_json({'error':'Whisper CLI یا ggml-small.bin پیدا نشد؛ مسیر G:\\EDUPILOT_AUDIO را بررسی کنید.'},500)
    with tempfile.TemporaryDirectory() as td:
     wav=Path(td)/'input.wav';wav.write_bytes(data);out=Path(td)/'result'
     r=subprocess.run([str(WHISPER),'-m',str(MODEL),'-f',str(wav),'-l','fa','-otxt','-of',str(out)],capture_output=True,text=True,encoding='utf-8',errors='replace',timeout=180)
     txt=Path(str(out)+'.txt').read_text(encoding='utf-8').strip() if Path(str(out)+'.txt').exists() else r.stdout.strip()
     if r.returncode and not txt:return self.send_json({'error':r.stderr[-1200:] or 'Whisper اجرا نشد'},500)
     return self.send_json({'text':txt})
   elif self.path=='/speak':
    txt=json.loads(data.decode('utf-8')).get('text','').strip()
    if not txt:return self.send_json({'error':'متنی برای گفتن وجود ندارد'},400)
    if not PIPER.exists() or not VOICE.exists():return self.send_json({'error':'Piper یا مدل صدای Mana پیدا نشد؛ مسیر G:\\EDUPILOT_AUDIO را بررسی کنید.'},500)
    with tempfile.TemporaryDirectory() as td:
     wav=Path(td)/'speech.wav'
     r=subprocess.run([str(PIPER),'--model',str(VOICE),'--output_file',str(wav)],input=txt.encode('utf-8'),capture_output=True,timeout=180)
     if r.returncode or not wav.exists():return self.send_json({'error':r.stderr.decode('utf-8','replace')[-1200:] or 'Piper اجرا نشد'},500)
     b=wav.read_bytes();self.send_response(200);self.send_header('Content-Type','audio/wav');self.send_header('Content-Length',str(len(b)));self.end_headers();self.wfile.write(b)
   else:self.send_json({'error':'مسیر نامعتبر'},404)
  except subprocess.TimeoutExpired:self.send_json({'error':'پردازش صوتی بیش از حد طول کشید'},500)
  except Exception as e:self.send_json({'error':str(e)},500)
 def log_message(self,*args):print(self.log_date_time_string(),self.requestline)
class Reuse(socketserver.TCPServer):allow_reuse_address=True
if __name__=='__main__':
 print(f'EDUPILOT v5.3 + Offline Voice: http://127.0.0.1:{PORT}')
 print('Keep this window open. Stop with Ctrl+C.')
 with Reuse(('127.0.0.1',PORT),Handler) as server:server.serve_forever()
