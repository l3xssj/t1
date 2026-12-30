"""Junta la pieza con su sombra y crea los fotogramas intermedios (flujo óptico). Uso: une.py pieza [pieza…]"""
import sys, glob, os, cv2, numpy as np
from concurrent.futures import ThreadPoolExecutor
cv2.setNumThreads(1); import os; A = os.path.dirname(os.path.abspath(__file__)) + '/../../RECURSOS/'; F = A + '3d_fotogramas/'; O = A + '3d/'; K = dict(hdd=2, m2encaja=3, vuelo=3, ranuras=3, tpm=4, gpulargo=4); K_ = 3
def lee(f): a = cv2.imread(f, cv2.IMREAD_UNCHANGED).astype(np.float32) / 255; a = a if a.shape[2] == 4 else np.dstack([a, np.ones(a.shape[:2], np.float32)]); a[..., :3] *= a[..., 3:]; return a
def pieza(p):
    fs = sorted(glob.glob(f'{F}{p}/*.webp')); sal = O + p; os.makedirs(sal, exist_ok=True); tec = p.startswith('tecla')
    def carga(f):
        a = lee(f); s = f'{F}{p}/s/{os.path.basename(f)}'; h, w = a.shape[:2]; W = 540 if tec else 1080; H = int(round(h * W / w))
        a = cv2.resize(a, (W, H), interpolation=cv2.INTER_CUBIC); g = cv2.GaussianBlur(a, (0, 0), 1.1); a = np.clip(a + .45 * (a - g), 0, 1); a[..., :3] = np.minimum(a[..., :3], 1)
        if os.path.exists(s): b = cv2.GaussianBlur(cv2.resize(lee(s), (W, H), interpolation=cv2.INTER_CUBIC), (0, 0), 3); y, x = np.mgrid[0:H, 0:W]; m = np.clip(np.minimum(np.minimum(x, W - 1 - x), np.minimum(y, H - 1 - y)) / (.17 * H), 0, 1); b = b * (m * m * (3 - 2 * m))[..., None].astype(np.float32); a = a + b * (1 - a[..., 3:])
        return np.clip(a, 0, 1)
    def guarda(n, a): al = a[..., 3:]; c = np.where(al > 1e-4, a[..., :3] / np.maximum(al, 1e-4), 0); cv2.imwrite(f'{sal}/{n:04d}.webp', (np.clip(np.dstack([c, al]), 0, 1) * 255 + .5).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])
    I = [carga(f) for f in fs]
    if tec: [guarda(i, a) for i, a in enumerate(I)]; return p, len(I)
    k = K.get(p, K_); gris = [((a[..., :3].mean(2) + .5 * (1 - a[..., 3])) * 255).astype(np.uint8) for a in I]; yy, xx = np.mgrid[0:I[0].shape[0], 0:I[0].shape[1]].astype(np.float32)
    def par(i):
        guarda(i * k, I[i])
        if i == len(I) - 1: return
        d = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); f = d.calc(gris[i], gris[i + 1], None); b = d.calc(gris[i + 1], gris[i], None)
        for j in range(1, k): s = j / k; A = cv2.remap(I[i], xx + s * b[..., 0] * 1, yy + s * b[..., 1] * 1, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); B = cv2.remap(I[i + 1], xx + (1 - s) * f[..., 0], yy + (1 - s) * f[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); guarda(i * k + j, (1 - s) * A + s * B)
    with ThreadPoolExecutor(3) as ex: list(ex.map(par, range(len(I))))
    return p, (len(I) - 1) * k + 1
for p in sys.argv[1:]: print(*pieza(p), flush=True)
