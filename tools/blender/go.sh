# bash tools/blender/go.sh scene OUT part frames scale samples
B="/c/Program Files/Blender Foundation/Blender 5.3/blender.exe"; mkdir -p "$2"
"$B" -b -P tools/blender/$1.py -- "$2" $3 $4 $5 $6 > "$2/$3_$4.log" 2>&1; echo "$3 $4: $(grep -c Saved "$2/$3_$4.log") $(grep -i "error\|, line" "$2/$3_$4.log" | grep -v HIP | tail -3 | cut -c1-160)"
