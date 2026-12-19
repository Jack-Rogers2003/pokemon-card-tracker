# Kubernetes with minikube

```bash
minikube start
make k8s-up          # builds images, applies manifests, waits for Postgres and migrations
kubectl -n card-tracker get pods -w

# the web build points at localhost:8000; run each port-forward in its own terminal
# terminal 1
kubectl -n card-tracker port-forward svc/api 8000:8000
# terminal 2
kubectl -n card-tracker port-forward svc/web 8080:80

# load data
kubectl apply -f infra/k8s/sync-job.yaml
kubectl -n card-tracker logs job/cards-sync -f

make k8s-down
```

`make k8s-migrate` reruns the one-shot schema migration Job after a migration change. For manual rollout, wait for Postgres, run that Job, then apply the API deployment. The API image itself does not migrate at startup. The maintained `k8s-up` helper targets Minikube; kind is not currently a documented or tested workflow.

Notes: credentials in `infra/k8s/secret.yaml` are dev-only. Images live on an `emptyDir` in the API pod, so they are lost on restart; production deployments can use R2 only after artwork redistribution rights are confirmed.
