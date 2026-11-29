const fs = require('fs');
const zlib = require('zlib');

const root = 'C:/Users/j_ms0/Projects/code/Music-Recognition-and-Marketplace/docs/architecture/aws-export';
const cells = [];
const escapeXml = value => String(value)
  .replace(/&/g, '&amp;')
  .replace(/"/g, '&quot;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;');

function vertex(id, value, style, x, y, width, height) {
  cells.push(`<mxCell id="${id}" value="${escapeXml(value)}" style="${escapeXml(style)}" vertex="1" parent="1"><mxGeometry x="${x}" y="${y}" width="${width}" height="${height}" as="geometry"/></mxCell>`);
}

function boundary(id, label, groupIcon, color, x, y, width, height, options = {}) {
  const fill = options.fill ?? 'none';
  const dashed = options.dashed ? 1 : 0;
  const fontSize = options.fontSize ?? 16;
  const style = `sketch=0;outlineConnect=0;gradientColor=none;html=1;whiteSpace=wrap;fontSize=${fontSize};shape=mxgraph.aws4.group;grIcon=mxgraph.aws4.${groupIcon};strokeColor=${color};fillColor=${fill};verticalAlign=top;align=left;spacingLeft=42;spacingTop=9;fontColor=${color};dashed=${dashed};strokeWidth=2;`;
  vertex(id, label, style, x, y, width, height);
}

function subnet(id, label, x, y, width, height) {
  const style = 'rounded=0;html=1;whiteSpace=wrap;verticalAlign=top;align=left;spacingLeft=12;spacingTop=8;fontColor=#386B8A;fontSize=14;fontStyle=1;fillColor=#EAF4FA;strokeColor=#78AFCB;strokeWidth=1.5;';
  vertex(id, label, style, x, y, width, height);
}

function awsIcon(id, resource, x, y, size = 60, color = '#E65A00') {
  const style = `sketch=0;outlineConnect=0;fontColor=#232F3E;gradientColor=none;fillColor=${color};strokeColor=none;verticalLabelPosition=bottom;verticalAlign=top;align=center;html=1;aspect=fixed;shape=mxgraph.aws4.resourceIcon;resIcon=mxgraph.aws4.${resource};`;
  vertex(id, '', style, x, y, size, size);
}

function basicIcon(id, resource, x, y, size = 58, color = '#232F3E') {
  const style = `sketch=0;outlineConnect=0;fontColor=#232F3E;gradientColor=none;fillColor=${color};strokeColor=none;verticalLabelPosition=bottom;verticalAlign=top;align=center;html=1;aspect=fixed;shape=mxgraph.aws4.${resource};`;
  vertex(id, '', style, x, y, size, size);
}

function text(id, value, x, y, width, height, size = 14, align = 'center', color = '#232F3E', bold = false) {
  const style = `text;html=1;align=${align};verticalAlign=middle;whiteSpace=wrap;strokeColor=none;fillColor=none;fontColor=${color};fontSize=${size};fontStyle=${bold ? 1 : 0};`;
  vertex(id, value, style, x, y, width, height);
}

function edge(id, label, source, target, options = {}) {
  const color = options.color ?? '#37475A';
  const dash = options.dashed ? 'dashed=1;dashPattern=7 5;' : '';
  const dotted = options.dotted ? 'dashed=1;dashPattern=2 5;' : '';
  const arrow = options.arrow === false
    ? 'startArrow=none;startFill=0;endArrow=none;endFill=0;'
    : 'startArrow=none;startFill=0;endArrow=block;endFill=1;';
  const points = options.points ?? [];
  const style = `edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;${arrow}strokeColor=${color};strokeWidth=${options.width ?? 2};fontColor=#37475A;fontSize=13;labelBackgroundColor=#FFFFFF;${dash}${dotted}`;
  const waypoints = points.length
    ? `<Array as="points">${points.map(([x, y]) => `<mxPoint x="${x}" y="${y}"/>`).join('')}</Array>`
    : '';
  cells.push(`<mxCell id="${id}" value="${escapeXml(label)}" style="${escapeXml(style)}" edge="1" parent="1" source="${source}" target="${target}"><mxGeometry relative="1" as="geometry">${waypoints}</mxGeometry></mxCell>`);
}

// Scope boundaries first so every icon and connection remains readable on top.
boundary('aws', 'AWS Cloud · Account 681311247029', 'group_aws_cloud', '#232F3E', 190, 35, 950, 780, { fontSize: 18 });
boundary('region', 'Region · ap-southeast-2 (Sydney)', 'group_region', '#748398', 220, 125, 890, 670, { fontSize: 16 });
boundary('vpc', 'VPC · melodex-vpc · 10.40.0.0/16', 'group_vpc', '#248814', 320, 325, 770, 455, { fontSize: 16, fill: '#FAFCF8' });
boundary('az_a', 'Availability Zone · ap-southeast-2a', 'group_availability_zone', '#7099B3', 340, 585, 350, 190, { fontSize: 14, dashed: true, fill: '#F4F9FC' });
boundary('az_b', 'Availability Zone · ap-southeast-2b', 'group_availability_zone', '#7099B3', 705, 585, 365, 190, { fontSize: 14, dashed: true, fill: '#F4F9FC' });
subnet('subnet_a', 'Public subnet · 10.40.0.0/24', 355, 625, 320, 135);
subnet('subnet_b', 'Public subnet · 10.40.1.0/24', 720, 625, 335, 135);

// Account and regional services.
awsIcon('ecr', 'ecr', 278, 165, 52, '#E65A00');
text('ecr_label', '<b>Amazon ECR</b><br>melodex · immutable tags<br>Lifecycle keeps 10', 235, 220, 140, 58, 13);
awsIcon('secrets', 'secrets_manager', 470, 165, 52, '#C7131F');
text('secrets_label', '<b>Secrets Manager</b><br>melodex/runtime', 410, 220, 175, 48, 13);
awsIcon('iam', 'identity_and_access_management', 660, 165, 52, '#C7131F');
text('iam_label', '<b>IAM execution role</b><br>melodex-task-execution', 595, 220, 185, 48, 13);
awsIcon('cloudwatch', 'cloudwatch', 860, 165, 52, '#BC1356');
text('cloudwatch_label', '<b>CloudWatch</b><br>/melodex/production · 7 days<br>Service monitoring dashboard', 795, 220, 190, 58, 13);
text('support_note', 'Fargate runtime: image from ECR · secret from Secrets Manager · execution role · logs and metrics to CloudWatch', 250, 285, 830, 26, 12, 'center', '#536273');

// VPC ingress, public routing and application target.
basicIcon('user', 'users', 15, 380, 48, '#232F3E');
text('user_label', 'Melodex user', 0, 430, 80, 26, 13);
basicIcon('internet', 'internet_alt2', 105, 380, 48, '#232F3E');
text('internet_label', 'Public internet', 82, 430, 95, 26, 13);
awsIcon('igw', 'internet_gateway', 350, 365, 54, '#5A30B5');
text('igw_label', '<b>Internet Gateway</b><br>melodex-internet-gateway', 300, 423, 155, 46, 13);
awsIcon('alb', 'application_load_balancer', 790, 365, 54, '#5A30B5');
text('alb_label', '<b>Application Load Balancer</b><br>melodex-web · HTTP :80<br>Target group · HTTP :8080', 850, 362, 200, 70, 13, 'left');
awsIcon('route_table', 'route_table', 520, 465, 44, '#5A30B5');
text('route_table_label', '<b>Public route table</b><br>0.0.0.0/0 → IGW<br>Associated with both subnets', 570, 462, 190, 58, 12, 'left');

// The ALB spans both availability zones; the single running Fargate task is in 2b.
text('az_a_note', 'ALB subnet mapping<br>No running ECS task', 390, 670, 250, 42, 14, 'center', '#386B8A');
awsIcon('fargate', 'fargate', 850, 650, 48, '#E65A00');
text('fargate_label', '<b>ECS service · Fargate</b><br>melodex-cluster / melodex-production<br>1 task · public IP<br>Task SG allows traffic from ALB SG', 748, 700, 278, 58, 12);

// Managed services outside the AWS account.
vertex('neon', '<b>Neon PostgreSQL</b><br>Managed database<br>TLS :5432', 'shape=cylinder3;html=1;whiteSpace=wrap;boundedLbl=1;size=15;fillColor=#EEF2FF;strokeColor=#5266E8;strokeWidth=2;fontColor=#232F3E;fontSize=14;align=center;verticalAlign=middle;', 1170, 450, 205, 95);
vertex('shazam', '<b>Shazam · RapidAPI</b><br>Audio recognition API<br>HTTPS :443', 'rounded=1;arcSize=8;html=1;whiteSpace=wrap;fillColor=#F8FAFC;strokeColor=#64748B;strokeWidth=2;fontColor=#232F3E;fontSize=14;align=center;verticalAlign=middle;spacing=10;', 1170, 610, 205, 95);

// Primary request path, external integrations, and the default public route.
edge('user_to_internet', '', 'user', 'internet');
edge('internet_to_igw', '', 'internet', 'igw');
edge('igw_to_alb', 'HTTP :80', 'igw', 'alb');
edge('alb_to_fargate', '', 'alb', 'fargate', { points: [[817, 500], [1045, 500], [1045, 675], [920, 675]] });
edge('fargate_to_neon', '', 'fargate', 'neon', { points: [[920, 660], [1125, 660], [1125, 498]], width: 1.8 });
edge('fargate_to_shazam', '', 'fargate', 'shazam', { points: [[920, 665], [1125, 665]], width: 1.8 });

const xml = `<?xml version="1.0" encoding="UTF-8"?><mxfile host="app.diagrams.net" modified="2026-11-29T00:00:00.000Z" agent="Mozilla/5.0" version="24.7.17"><diagram id="melodex-aws-prod" name="AWS Infrastructure"><mxGraphModel dx="1400" dy="850" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="1400" pageHeight="850" math="0" shadow="0"><root><mxCell id="0"/><mxCell id="1" parent="0"/>${cells.join('')}</root></mxGraphModel></diagram></mxfile>`;
const drawioPath = `${root}/melodex-aws-infrastructure.drawio`;
fs.writeFileSync(drawioPath, xml, 'utf8');
const encoded = zlib.deflateRawSync(Buffer.from(encodeURIComponent(xml), 'utf8')).toString('base64');
console.log(JSON.stringify({ drawioPath, url: `https://app.diagrams.net/#R${encodeURIComponent(encoded)}` }));
