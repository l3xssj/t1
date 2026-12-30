# Calcula todas las piezas (varias horas). BPY es el Python que tiene instalado bpy (Blender 5.0)
cd "$(dirname "$0")"; export HILOS=4; BPY=${BPY:-python3}
while read p a m; do nice -n 10 $BPY piezas.py $p ../../RECURSOS/3d_fotogramas 0 -1 $a $m > logf_$p.txt 2>&1; echo "$p $? $(date +%T) $(grep -E "Traceback|Error" logf_$p.txt | grep -v CUEW | tail -1)"; done <<'L'
torre 960 10
sata 960 10
m2 960 10
tecla_Ctrl 480 10
tecla_Mayús 480 10
tecla_Esc 480 10
m2encaja 810 8
gpu 960 10
hdd 960 10
tecla_Intro 480 10
tecla_Win 480 10
tecla_R 480 10
tecla_V 480 10
pareja 960 10
modulos 960 10
placa 960 10
cpu 960 10
ddr4 960 10
ddr5 960 10
externo 960 10
fuente 960 10
enchufes 960 10
gpulargo 960 10
vuelo 810 8
ranuras 810 8
tpm 810 8
L
