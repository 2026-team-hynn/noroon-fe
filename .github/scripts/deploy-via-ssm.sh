#!/usr/bin/env bash
set -euo pipefail

: "${AWS_REGION:?AWS_REGION is required}"
: "${INSTANCE_ID:?INSTANCE_ID is required}"
: "${IMAGE_URI:?IMAGE_URI is required}"
: "${SERVICE_NAME:?SERVICE_NAME is required}"

registry="${IMAGE_URI%%/*}"
migration_command="${MIGRATION_COMMAND:-}"

parameters="$({
  jq -nc \
    --arg region "$AWS_REGION" \
    --arg registry "$registry" \
    --arg image "$IMAGE_URI" \
    --arg service "$SERVICE_NAME" \
    --arg migration "$migration_command" \
    '{commands: ([
      "set -eu",
      ("aws ecr get-login-password --region " + $region + " | docker login --username AWS --password-stdin " + $registry),
      "cd /opt/noroon",
      ("sed -i \\"s|^IMAGE_URI=.*|IMAGE_URI=" + $image + "|\\" .env.production"),
      "docker compose --env-file .env.production -f compose.prod.yml pull"
    ] + (if $migration == "" then [] else [$migration] end) + [
      "docker compose --env-file .env.production -f compose.prod.yml up -d --remove-orphans",
      ("for attempt in $(seq 1 36); do status=$(docker inspect --format=\\"{{if .State.Health}}{{.State.Health.Status}}{{else}}none{{end}}\\" " + $service + " 2>/dev/null || true); if [ \\"$status\\" = healthy ]; then echo container_health=healthy; exit 0; fi; sleep 5; done; docker logs --tail 100 " + $service + "; exit 1")
    ])}'
} )"

command_id="$(aws ssm send-command \
  --region "$AWS_REGION" \
  --instance-ids "$INSTANCE_ID" \
  --document-name AWS-RunShellScript \
  --comment "Deploy ${SERVICE_NAME} ${GITHUB_SHA:-manual}" \
  --parameters "$parameters" \
  --query 'Command.CommandId' \
  --output text)"

echo "SSM command: $command_id"

for attempt in $(seq 1 72); do
  status="$(aws ssm get-command-invocation --region "$AWS_REGION" --command-id "$command_id" --instance-id "$INSTANCE_ID" --query Status --output text 2>/dev/null || true)"
  case "$status" in
    Success) break ;;
    Failed|Cancelled|TimedOut|Cancelling) echo "Deployment failed with status: $status"; break ;;
  esac
  if [ "$attempt" -eq 72 ]; then
    echo "Timed out waiting for the deployment command"
    exit 1
  fi
  sleep 5
done

aws ssm get-command-invocation \
  --region "$AWS_REGION" \
  --command-id "$command_id" \
  --instance-id "$INSTANCE_ID" \
  --query '{Status:Status,Output:StandardOutputContent,Error:StandardErrorContent}' \
  --output json

test "$status" = "Success"
