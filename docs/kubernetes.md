# Kubernetes with minikube

```bash
minikube start
make k8s-up          # builds images, loads them into minikube, applies infra/k8s
kubectl -n card-tracker get pods -w

# the web build points at localhost:8000, so port-forward both services
kubectl -n card-tracker port-forward svc/api 8000:8000 &
kubectl -n card-tracker port-forward svc/web 8080:80

# load data
kubectl apply -f infra/k8s/sync-job.yaml
kubectl -n card-tracker logs job/cards-sync -f

make k8s-down
```

Notes: credentials in `infra/k8s/secret.yaml` are dev-only. Images live on an `emptyDir` in the API pod, so they are lost on restart; production uses R2 instead. `kind` works the same with `kind load docker-image` in place of `minikube image load`.
