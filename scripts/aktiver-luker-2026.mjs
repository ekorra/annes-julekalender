import { execFileSync } from 'node:child_process';

const gh = (...args) => execFileSync('gh', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trim();
const projectId = 'PVT_kwHOAFhS_84BuN8R';
const fieldId = 'PVTSSF_lAHOAFhS_84BuN8RzhsTdzc';
const inProgressId = '47fc9ee4';
const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Oslo', year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(new Date());
const date = Object.fromEntries(parts.map(part => [part.type, Number(part.value)]));
if (date.year !== 2026 || date.month !== 12) {
  console.log('Ingen luker skal aktiveres utenfor desember 2026.');
  process.exit(0);
}
const query = `query($id: ID!) { node(id: $id) { ... on ProjectV2 { items(first: 100) { nodes { id fieldValueByName(name: "Status") { ... on ProjectV2ItemFieldSingleSelectValue { name } } content { ... on Issue { title url } } } pageInfo { hasNextPage } } } } }`;
const result = JSON.parse(gh('api', 'graphql', '-f', `query=${query}`, '-f', `id=${projectId}`));
const project = result.data?.node;
if (!project?.items || project.items.pageInfo.hasNextPage) throw new Error('Kunne ikke lese alle prosjektets saker.');
const items = project.items.nodes.map(item => ({ ...item, status: item.fieldValueByName?.name }));
for (const item of items) {
  const match = /^(\d{1,2})\. desember$/.exec(item.content?.title ?? '');
  const day = Number(match?.[1]);
  if (!match || day < 1 || day > Math.min(date.day, 24) || item.status !== 'Backlog') continue;
  if (!/^https:\/\/github\.com\/ekorra\/annes-julekalender\/issues\/\d+$/.test(item.content.url ?? '')) continue;
  const issue = JSON.parse(gh('issue', 'view', item.content.url, '--json', 'state,assignees'));
  if (issue.state !== 'OPEN') continue;
  if (!issue.assignees.some(assignee => assignee.login === 'annerisbakk')) gh('issue', 'edit', item.content.url, '--add-assignee', 'annerisbakk');
  const mutation = 'mutation($project: ID!, $item: ID!, $field: ID!, $option: String!) { updateProjectV2ItemFieldValue(input: { projectId: $project, itemId: $item, fieldId: $field, value: { singleSelectOptionId: $option } }) { projectV2Item { id } } }';
  gh('api', 'graphql', '-f', `query=${mutation}`, '-f', `project=${projectId}`, '-f', `item=${item.id}`, '-f', `field=${fieldId}`, '-f', `option=${inProgressId}`);
  console.log(`Aktivert ${item.content.title}: ${item.content.url}`);
}
