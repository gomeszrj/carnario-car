#!/bin/sh
# Mede as páginas principais. Uso: CHROME_PATH=/caminho/do/chrome sh scripts/lighthouse.sh http://localhost:3000
B=${1:-http://localhost:3000}; mkdir -p docs/lighthouse
m() { for t in 1 2 3; do npx lighthouse "$B$2" --quiet --chrome-flags="--headless=new --no-sandbox" --output=json --output=html --output-path="docs/lighthouse/$1" $3 >/dev/null 2>&1; node -e 'process.exit(JSON.parse(require("fs").readFileSync("docs/lighthouse/'$1'.report.json")).runtimeError?1:0)' && break; done
node -e 'const r=JSON.parse(require("fs").readFileSync("docs/lighthouse/'$1'.report.json")),c=r.categories,a=r.audits,p=x=>Math.round(c[x].score*100);console.log("'$1'".padEnd(18),"desempenho",p("performance"),"acessibilidade",p("accessibility"),"boas práticas",p("best-practices"),"SEO",p("seo"),"| LCP",a["largest-contentful-paint"].displayValue,"CLS",a["cumulative-layout-shift"].displayValue,"TBT",a["total-blocking-time"].displayValue,"peso",Math.round(a["total-byte-weight"].numericValue/1024)+"KB")'; }
m inicio-celular / ; m estoque-celular /estoque ; m veiculo-celular /veiculo/clio-2015 ; m aluguel-celular /aluguel
m inicio-desktop / --preset=desktop ; m estoque-desktop /estoque --preset=desktop
