import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';

const query = `query($id: ID!) { node(id: $id) { ... on ProjectV2 { items(first: 100) { nodes { fieldValueByName(name: "Status") { ... on ProjectV2ItemFieldSingleSelectValue { name } } content { ... on Issue { number title url state repository { nameWithOwner } } } } pageInfo { hasNextPage } } } } }`;
const output = execFileSync('gh', ['api', 'graphql', '-f', `query=${query}`, '-f', 'id=PVT_kwHOAFhS_84BuN8R'], { encoding: 'utf8' });
const project = JSON.parse(output).data?.node;
if (!project?.items || project.items.pageInfo.hasNextPage) throw new Error('Kunne ikke lese alle prosjektsakene.');
const gifts = Array.from({ length: 24 }, (_, index) => {
  const day = index + 1;
  const issueNumber = day + 51;
  const matching = project.items.nodes.filter(item => item.content?.number === issueNumber && item.content.repository?.nameWithOwner === 'ekorra/annes-julekalender');
  if (matching.length !== 1) throw new Error(`Fant ikke entydig issue for ${day}. desember.`);
  const item = matching[0];
  const status = item.fieldValueByName?.name;
  if (!['Backlog', 'In progress', 'Done'].includes(status)) throw new Error(`Ukjent prosjektstatus for ${day}. desember: ${status}`);
  return { day, issueUrl: item.content.url, status, closed: item.content.state === 'CLOSED' };
});
mkdirSync('dist', { recursive: true });
writeFileSync('dist/kalenderstatus.json', JSON.stringify({ generatedAt: new Date().toISOString(), gifts }) + '\n');
console.log(`Skrev status for ${gifts.length} kalenderluker.`);
