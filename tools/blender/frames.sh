# bash tools/blender/frames.sh scene OUT "part part" frames scale samples : up to 2 at a time. Put CHUNK=1 in front for people and animals
S=$1; O=$2; IFS=' ' read -ra P <<< "$3"; for p in "${P[@]}"; do for f in $4; do echo "$p $f"; done; done | xargs -P 2 -L 1 bash -c 'bash tools/blender/go.sh "$0" "$1" "$4" "$5" "$2" "$3"' $S $O $5 $6
