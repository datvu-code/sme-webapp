value=`git describe --tags $(git rev-list --tags --max-count=1)`
echo ${value}
echo "dsfsdf"

outfile="$(date +%Y%m%d)"

arrIN=(${value//./ })

echo ${arrIN[@]}

if [ "${arrIN[1]}" = "$outfile" ]; then
    # arrIN[1] = 222
    arrIN[2]=$((arrIN[2]+1))
    echo \{\"version\": \"v."$outfile"."${arrIN[2]}"\"\}> ./src/version.json
    echo "::set-env name=version::"$outfile"."${arrIN[2]}""


    git tag -a v."$outfile"."${arrIN[2]}" -m "v."$outfile"."${arrIN[2]}""
else
    echo \{\"version\": \"v."$outfile".1\"\}> ./src/version.json
    echo "::set-env name=version::"$outfile".1"

    git tag -a v."$outfile".1 -m "v."$outfile".1"
fi
git push origin --tags -f