value=`cat ./src/version.txt`
outfile="$(date +%Y%m%d)"

arrIN=(${value//./ })

if [ "${arrIN[0]}" = "$outfile" ]; then
    # arrIN[1] = 222
    arrIN[1]=$((arrIN[1]+1))
    echo "$outfile"."${arrIN[1]}"> ./src/version.txt
    echo \{\"version\": \"v."$outfile"."${arrIN[1]}"\"\}> ./src/version.json
    echo "::set-env name=version::"$outfile"."${arrIN[1]}""
else
    echo "$outfile".1> ./src/version.txt
    echo \{\"version\": \"v."$outfile".1\"\}> ./src/version.json
    echo "::set-env name=version::"$outfile".1"
fi