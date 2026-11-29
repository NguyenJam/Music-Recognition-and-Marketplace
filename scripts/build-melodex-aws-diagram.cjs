const fs = require('fs');
const zlib = require('zlib');
const cells = [];
const esc = s => String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const vertex = (id, value, style, x, y, w, h) => cells.push(`<mxCell id="${id}" value="${esc(value)}" style="${esc(style)}" vertex="1" parent="1"><mxGeometry x="${x}" y="${y}" width="${w}" height="${h}" as="geometry"/></mxCell>`);
const edge = (id, value, source, target, color='#232F3E', dash=0, font=14, points='') => {
  let st = `edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;endArrow=block;endFill=1;strokeColor=${color};strokeWidth=2;fontColor=#232F3E;fontSize=${font};labelBackgroundColor=#FFFFFF;${dash?'dashed=1;dashPattern=8 4;':''}`;
  let geom = `<mxGeometry relative="1" as="geometry">${points ? `<Array as="points">${points.split(';').map(p=>{const [x,y]=p.split(',');return `<mxPoint x="${x}" y="${y}"/>`}).join('')}</Array>` : ''}</mxGeometry>`;
  cells.push(`<mxCell id="${id}" value="${esc(value)}" style="${esc(st)}" edge="1" parent="1" source="${source}" target="${target}">${geom}</mxCell>`);
};
const group = (id,label,icon,color,dash,x,y,w,h,font=17,fill='none') => vertex(id,label,`sketch=0;outlineConnect=0;gradientColor=none;html=1;whiteSpace=wrap;fontSize=${font};shape=mxgraph.aws4.group;grIcon=mxgraph.aws4.${icon};strokeColor=${color};fillColor=${fill};verticalAlign=top;align=left;spacingLeft=38;spacingTop=8;fontColor=${color};dashed=${dash};strokeWidth=2;`,x,y,w,h);
const card = (id,x,y,w,h) => vertex(id,'',`rounded=1;arcSize=10;whiteSpace=wrap;html=1;fillColor=#FFFFFF;strokeColor=#C9D1D9;strokeWidth=1.5;`,x,y,w,h);
const text = (id,value,x,y,w,h,size=15,align='left',color='#232F3E',weight=0) => vertex(id,value,`text;html=1;align=${align};verticalAlign=middle;whiteSpace=wrap;strokeColor=none;fillColor=none;fontColor=${color};fontSize=${size};fontStyle=${weight};`,x,y,w,h);
const awsIcon = (id,resource,x,y,s=66,color='#D05C17') => vertex(id,'',`sketch=0;outlineConnect=0;fontColor=#232F3E;gradientColor=#F78E04;gradientDirection=north;fillColor=${color};strokeColor=#FFFFFF;dashed=0;verticalLabelPosition=bottom;verticalAlign=top;align=center;html=1;aspect=fixed;shape=mxgraph.aws4.resourceIcon;resIcon=mxgraph.aws4.${resource};`,x,y,s,s);
const basicIcon = (id,shape,x,y,w,h,fill='#5A30B5')=>vertex(id,'',`sketch=0;outlineConnect=0;fontColor=#232F3E;gradientColor=none;fillColor=${fill};strokeColor=none;verticalLabelPosition=bottom;verticalAlign=top;align=center;html=1;aspect=fixed;shape=mxgraph.aws4.${shape};`,x,y,w,h);
// Header and AWS scope boundaries.
text('title','Melodex · AWS infrastructure',220,24,1000,48,32,'left','#232F3E',1);
text('subtitle','Deployed resources · account 681311247029 · ap-southeast-2',222,70,1050,30,16,'left','#545B64',0);
group('awscloud','AWS Cloud','group_aws_cloud','#232F3E',0,195,120,1535,1200,18);
group('region','Region · ap-southeast-2','group_region','#00A4A6',1,245,175,1435,1090,17);
group('vpc','VPC · melodex-vpc · 10.40.0.0/16','group_vpc','#248814',0,275,465,1355,710,17);
group('az1','Availability Zone · ap-southeast-2a','group_availability_zone','#607D8B',1,300,775,580,330,15);
group('az2','Availability Zone · ap-southeast-2b','group_availability_zone','#607D8B',1,900,775,700,330,15);
group('subnet1','Public subnet · melodex-public-1 · 10.40.0.0/24','group_security_group','#248814',0,317,810,546,275,14,'#E9F3E6');
group('subnet2','Public subnet · melodex-public-2 · 10.40.1.0/24','group_security_group','#248814',1,917,810,666,275,14,'#E9F3E6');
vertex('externalBoundary','External services · outside AWS','rounded=0;whiteSpace=wrap;html=1;verticalAlign=top;align=left;spacingLeft=18;spacingTop=10;fontColor=#545B64;fontSize=17;fontStyle=1;strokeColor=#8795A1;fillColor=#F8FAFC;dashed=1;strokeWidth=2;',1750,480,490,590);
// AWS regional services: cards stay outside the VPC.
card('ecrCard',285,230,315,175); card('secretsCard',625,230,315,175); card('iamCard',965,230,315,175); card('cwCard',1305,230,315,175);
awsIcon('ecr','ecr',303,281,64); text('ecrLabel','<b>Amazon ECR</b><br>Private repository · melodex<br>Immutable tags · scan on push<br>Lifecycle keeps newest 10',378,245,207,145,15);
awsIcon('secrets','secrets_manager',643,281,64,'#C7131F'); text('secretsLabel','<b>Secrets Manager</b><br>melodex/runtime<br>DB · Shazam · admin secrets<br>Secret values hidden',718,245,207,145,15);
awsIcon('iam','identity_and_access_management',983,281,64,'#C7131F'); text('iamLabel','<b>Task execution role</b><br>melodex-task-execution<br>ECR pull · secret read · logs<br>No task role assigned',1058,245,207,145,15);
awsIcon('cw','cloudwatch',1323,281,64,'#BC1356'); text('cwLabel','<b>CloudWatch</b><br>/melodex/production logs<br>Melodex-Service-Monitoring<br>CPU · memory · ALB · 5xx',1398,245,207,145,15);
// Ingress path and target group.
basicIcon('users','users',20,555,66,66,'#232F3E'); text('usersLabel','Browser users',2,621,102,30,14,'center');
basicIcon('internet','internet_alt2',115,555,66,66,'#232F3E'); text('internetLabel','Internet',108,621,82,30,14,'center');
basicIcon('igw','internet_gateway',290,535,76,76,'#5A30B5'); text('igwLabel','Internet Gateway<br>igw-0e3d4bcac205a8553<br>Public route: 0.0.0.0/0',265,612,195,75,14,'center');
basicIcon('alb','application_load_balancer',530,535,76,76,'#5A30B5'); text('albLabel','<b>Application Load Balancer</b><br>melodex-web · HTTP :80<br>SG allows public TCP :80',470,612,200,78,14,'center');
vertex('targetGroup','<b>Target group · melodex-app</b><br>HTTP :8080 · IP targets<br>Health check · /api/health · healthy','rounded=1;arcSize=8;whiteSpace=wrap;html=1;align=center;verticalAlign=middle;spacing=10;fillColor=#FFFFFF;strokeColor=#607D8B;fontColor=#232F3E;fontSize=15;',735,535,270,120);
// Availability zones and workload placement.
vertex('az1Note','<b>No application task in this AZ</b><br>Load balancer subnet attachment only','rounded=1;arcSize=8;whiteSpace=wrap;html=1;align=center;verticalAlign=middle;spacing=10;fillColor=#FFFFFF;strokeColor=#C9D1D9;fontColor=#545B64;fontSize=15;',390,890,400,92);
awsIcon('ecs','ecs',1000,860,68,'#D05C17'); text('ecsLabel','<b>Amazon ECS service</b><br>melodex-cluster<br>melodex-production · 1 task',965,930,190,94,15,'center');
awsIcon('fargate','fargate',1240,860,68,'#D05C17'); text('taskLabel','<b>AWS Fargate task</b><br>melodex-production:2<br>512 CPU · 2 GiB RAM<br>10.40.1.48:8080 · public IP',1195,930,220,94,15,'center');
vertex('taskSecurity','Task SG · TCP :8080 from ALB SG only','rounded=1;arcSize=6;whiteSpace=wrap;html=1;align=center;verticalAlign=middle;fillColor=#FFF8F6;strokeColor=#DD3522;fontColor=#232F3E;fontSize=14;',950,1030,600,42);
text('deploymentNote','One running task · public IP enabled · no NAT Gateway',930,1107,650,32,14,'center','#334155',0);
// External service details.
vertex('neon','<b>Neon PostgreSQL</b><br>Hosted database<br>Catalogue and marketplace data','rounded=1;arcSize=8;whiteSpace=wrap;html=1;align=center;verticalAlign=middle;spacing=10;fillColor=#EEF2FF;strokeColor=#5266E8;fontColor=#232F3E;fontSize=17;',1800,610,390,130);
vertex('shazam','<b>Shazam · RapidAPI</b><br>External audio-recognition API','rounded=1;arcSize=8;whiteSpace=wrap;html=1;align=center;verticalAlign=middle;spacing=10;fillColor=#F1F5F9;strokeColor=#64748B;fontColor=#232F3E;fontSize=17;',1800,825,390,110);
// Data and service relationships. Edges are kept in clear lanes between groups.
edge('userInternet','', 'users','internet','#232F3E',0,14);
edge('internetIgw','HTTPS :80', 'internet','igw','#232F3E',0,14);
edge('igwAlb','HTTP :80', 'igw','alb','#232F3E',0,14);
edge('albTg','listener · forward', 'alb','targetGroup','#232F3E',0,14);
edge('tgEcs','HTTP :8080', 'targetGroup','ecs','#232F3E',0,14,'870,700;1075,700');
edge('ecsTask','Fargate task', 'ecs','fargate','#232F3E',0,14);
edge('ecrTask','image pull', 'ecr','fargate','#8C5AE8',1,14,'450,438;1275,438');
edge('secretTask','runtime secrets', 'secrets','fargate','#D04435',1,14,'790,720;1275,720');
edge('roleTask','execution role', 'iam','ecs','#D04435',1,14,'1120,450;1035,450');
edge('taskLogs','awslogs', 'fargate','cw','#BC1356',1,14,'1625,895;1625,450;1460,450');
edge('albMetrics','ALB metrics', 'alb','cw','#8C5AE8',1,14,'570,450;1460,450');
edge('ecsMetrics','ECS CPU / memory', 'ecs','cw','#8C5AE8',1,14,'1050,745;1590,745;1590,430');
edge('taskNeon','PostgreSQL · TLS', 'fargate','neon','#5266E8',1,14,'1650,895;1650,675');
edge('taskShazam','HTTPS :443', 'fargate','shazam','#64748B',1,14,'1675,895;1675,880');
const xml=`<mxfile host="app.diagrams.net" modified="2026-11-29T00:00:00.000Z" agent="Mozilla/5.0" version="24.7.17"><diagram id="melodex-aws-prod" name="Melodex AWS Infrastructure"><mxGraphModel dx="2400" dy="1450" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="2400" pageHeight="1450" math="0" shadow="0"><root><mxCell id="0"/><mxCell id="1" parent="0"/>${cells.join('')}</root></mxGraphModel></diagram></mxfile>`;
fs.writeFileSync('docs/architecture/melodex-aws-infrastructure.drawio',xml,'utf8');
const compressed=zlib.deflateRawSync(Buffer.from(encodeURIComponent(xml),'utf8')).toString('base64');
console.log('https://app.diagrams.net/#R'+encodeURIComponent(compressed));
