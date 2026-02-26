.PHONY: runtime-install runtime-dev-local runtime-smoke orchestrator-test check

runtime-install:
	cd runtime && npm ci

runtime-dev-local:
	cd runtime && npx wrangler dev --local

runtime-smoke:
	curl -i http://127.0.0.1:8787/healthz

orchestrator-test:
	cd orchestrator && python3 -m pytest -q

check: orchestrator-test
	cd runtime && node --input-type=module -e "import('./infra/cloudflare/worker.js').then(()=>console.log('runtime worker import ok'))"
