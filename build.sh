mkdir -p public
sed -e 's#</body>#<script src="/extra.js"></script></body>#' \
    -e 's#W\.useState(av())#W.useState(()=>localStorage.tid||(localStorage.tid=av()))#' \
    index.html > public/index.html
cp extra.js public/
