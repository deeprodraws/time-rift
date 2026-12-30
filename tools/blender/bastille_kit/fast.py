# fast.py cmd...: runs a program of mine without Windows' slow background mode
import ctypes as C, sys, time, subprocess, os
k = C.windll.kernel32; k.GetCurrentProcess.restype = C.c_void_p; k.GetPriorityClass.argtypes = [C.c_void_p]; k.SetPriorityClass.argtypes = [C.c_void_p, C.c_uint]; k.SetProcessInformation.argtypes = [C.c_void_p, C.c_int, C.c_void_p, C.c_uint]
class T(C.Structure): _fields_ = [('v', C.c_uint), ('m', C.c_uint), ('s', C.c_uint)]
def go(h): return k.SetPriorityClass(h, 0x20), k.SetProcessInformation(h, 4, C.byref(T(1, 1, 0)), 12)
h = k.GetCurrentProcess()
if len(sys.argv) == 1:
    def L():
        t = time.time(); s = 0
        for i in range(2 * 10**6): s += i
        return round(time.time() - t, 2)
    print('priority', hex(k.GetPriorityClass(h)), L()); print(go(h), L())
else:
    go(h); p = subprocess.Popen(sys.argv[1:]); go(int(p._handle)); seen = set()
    try: import psutil
    except ImportError: sys.exit(p.wait())
    k.OpenProcess.restype = C.c_void_p; k.CloseHandle.argtypes = [C.c_void_p]
    while p.poll() is None:      # and everything it starts, such as a test browser
        try:
            for q in psutil.Process(p.pid).children(recursive=True):
                if q.pid not in seen:
                    seen.add(q.pid); o = k.OpenProcess(0x200, False, q.pid)
                    if o: go(o); k.CloseHandle(o)
        except psutil.Error: pass
        time.sleep(.3)
    sys.exit(p.returncode)
