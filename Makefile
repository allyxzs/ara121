.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara121 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara121 demo

grafico:
	./bin/ara121 grafico > assets/grafico.svg

serve:
	./bin/ara121 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara121 grafico > /tmp/ara121-grafico-check.svg
	diff assets/grafico.svg /tmp/ara121-grafico-check.svg
	./bin/ara121 demo > /dev/null
	./bin/ara121 analisar exemplo/valores.json > /dev/null

clean:
	rm -rf node_modules dist
