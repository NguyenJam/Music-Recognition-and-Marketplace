"""Render a current-state Melodex topology using the AWS icon library.

The diagram follows the AWS architecture-diagram workflow in the AWS blog:
AWS service icons, logical boundaries, and labeled network relationships.
"""

from pathlib import Path

from diagrams import Cluster, Diagram, Edge
from diagrams.aws.compute import ElasticContainerServiceService, EC2ContainerRegistry
from diagrams.aws.management import Cloudwatch, CloudwatchLogs
from diagrams.aws.network import (
    ElbApplicationLoadBalancer,
    InternetGateway,
    PublicSubnet,
    RouteTable,
)
from diagrams.aws.security import IAMRole, SecretsManager
from diagrams.generic.blank import Blank
from diagrams.onprem.client import User
from diagrams.onprem.database import Postgresql
from diagrams.onprem.network import Internet


OUT = Path(__file__).resolve().parent

AWS_CLOUD = {
    "bgcolor": "#FFFFFF",
    "color": "#232F3E",
    "penwidth": "2.0",
    "style": "solid",
    "fontname": "Arial",
    "fontsize": "16",
    "fontcolor": "#232F3E",
    "labeljust": "l",
    "labelloc": "t",
    "margin": "22",
}
REGION = {
    "bgcolor": "#FFFFFF",
    "color": "#68778A",
    "penwidth": "1.3",
    "style": "rounded",
    "fontname": "Arial",
    "fontsize": "13",
    "fontcolor": "#37475A",
    "labeljust": "l",
    "labelloc": "t",
    "margin": "18",
}
VPC = {
    "bgcolor": "#F7FBF6",
    "color": "#3F8624",
    "penwidth": "1.8",
    "style": "rounded",
    "fontname": "Arial",
    "fontsize": "13",
    "fontcolor": "#2F6B1F",
    "labeljust": "l",
    "labelloc": "t",
    "margin": "18",
}
AZ = {
    "bgcolor": "#F5F9FC",
    "color": "#77A9C8",
    "penwidth": "1.2",
    "style": "dashed",
    "fontname": "Arial",
    "fontsize": "11",
    "fontcolor": "#386B8A",
    "labeljust": "l",
    "labelloc": "t",
    "margin": "14",
}
SUBNET = {
    "bgcolor": "#EAF4FA",
    "color": "#78AFCB",
    "penwidth": "1.0",
    "style": "rounded",
    "fontname": "Arial",
    "fontsize": "10",
    "fontcolor": "#386B8A",
    "labeljust": "l",
    "labelloc": "t",
    "margin": "12",
}


with Diagram(
    "AWS Cloud | Melodex production",
    filename=str(OUT / "melodex-aws-infrastructure"),
    outformat=["png", "pdf", "svg", "dot"],
    show=False,
    direction="TB",
    curvestyle="ortho",
    graph_attr={
        "bgcolor": "#FFFFFF",
        "pad": "0.35",
        "splines": "ortho",
        "overlap": "false",
        "compound": "true",
        "outputorder": "edgesfirst",
        "fontname": "Arial",
        "fontsize": "16",
        "fontcolor": "#232F3E",
        "dpi": "135",
        "nodesep": "0.62",
        "ranksep": "0.95",
        "label": "",
    },
    node_attr={
        "fontname": "Arial",
        "fontsize": "10",
        "fontcolor": "#232F3E",
        "margin": "0.10",
    },
    edge_attr={
        "fontname": "Arial",
        "fontsize": "9",
        "fontcolor": "#37475A",
        "color": "#566573",
        "penwidth": "1.25",
        "arrowsize": "0.75",
    },
) as diagram:
    # Actors and managed services sit outside the AWS account boundary.
    user = User("Melodex user", nodeid="user")
    internet = Internet("Public internet", nodeid="internet")

    with Cluster("AWS Cloud | Account 681311247029", graph_attr=AWS_CLOUD):
        task_role = IAMRole(
            "IAM task execution role\nmelodex-task-execution",
            nodeid="task_role",
        )

        with Cluster("Region | ap-southeast-2", graph_attr=REGION):
            ecr = EC2ContainerRegistry(
                "Amazon ECR\nmelodex · immutable tags · keep 10",
                nodeid="ecr",
            )
            secrets = SecretsManager(
                "AWS Secrets Manager\nmelodex/runtime",
                nodeid="secrets",
            )
            logs = CloudwatchLogs(
                "Amazon CloudWatch Logs\n/melodex/production · 7-day retention",
                nodeid="logs",
            )
            dashboard = Cloudwatch(
                "Amazon CloudWatch dashboard\nMelodex-Service-Monitoring",
                nodeid="dashboard",
            )

            with Cluster(
                "VPC | melodex-vpc | 10.40.0.0/16",
                graph_attr=VPC,
            ):
                igw = InternetGateway(
                    "Internet Gateway\nmelodex-internet-gateway",
                    nodeid="igw",
                )
                route_table = RouteTable(
                    "Public route table\n0.0.0.0/0 → Internet Gateway",
                    nodeid="route_table",
                )
                alb = ElbApplicationLoadBalancer(
                    "Application Load Balancer\nmelodex-web · HTTP :80\nSecurity group: TCP 80 from internet",
                    nodeid="alb",
                )

                with Cluster(
                    "Availability Zone | ap-southeast-2a",
                    graph_attr=AZ,
                ):
                    with Cluster(
                        "Public subnet | 10.40.0.0/24",
                        graph_attr=SUBNET,
                    ):
                        subnet_a = PublicSubnet(
                            "ALB attachment",
                            nodeid="subnet_a",
                        )

                with Cluster(
                    "Availability Zone | ap-southeast-2b",
                    graph_attr=AZ,
                ):
                    with Cluster(
                        "Public subnet | 10.40.1.0/24",
                        graph_attr=SUBNET,
                    ):
                        subnet_b = PublicSubnet(
                            "ECS task placement",
                            nodeid="subnet_b",
                        )
                        service = ElasticContainerServiceService(
                            "Amazon ECS service | AWS Fargate\nmelodex-production · 1 running task\nTask security group: TCP 8080 from ALB security group\nPublic IP enabled",
                            nodeid="service",
                        )

    with Cluster(
        "External services",
        graph_attr={
            "bgcolor": "#FFFFFF",
            "color": "#7A8793",
            "penwidth": "1.2",
            "style": "dashed",
            "fontname": "Arial",
            "fontsize": "13",
            "fontcolor": "#37475A",
            "labeljust": "l",
            "labelloc": "t",
            "margin": "16",
        },
    ):
        neon = Postgresql(
            "Neon PostgreSQL\nTLS :5432",
            nodeid="neon",
        )
        shazam = Blank(
            "Shazam / RapidAPI\nHTTPS :443",
            nodeid="shazam",
        )

    # Public request path and the application target.
    user >> internet >> igw
    igw >> Edge(label="HTTP :80") >> alb
    alb >> Edge(label="HTTP :8080 · target group") >> service

    # The route table is associated with both public subnets.
    route_table >> Edge(label="route") >> igw
    route_table >> Edge(style="dotted", constraint="false") >> subnet_a
    route_table >> Edge(style="dotted", constraint="false") >> subnet_b
    alb >> Edge(style="dotted", constraint="false") >> subnet_a
    alb >> Edge(style="dotted", constraint="false") >> subnet_b

    # Outbound application calls use the public subnet's Internet Gateway route.
    service >> Edge(label="egress") >> igw
    igw >> Edge(label="TLS :5432") >> neon
    igw >> Edge(label="HTTPS :443") >> shazam

    # Runtime support relationships.
    ecr >> Edge(label="image pull", style="dashed", constraint="false") >> service
    secrets >> Edge(label="runtime secrets", style="dashed", constraint="false") >> service
    task_role >> Edge(label="task execution", style="dashed", constraint="false") >> service
    service >> Edge(label="application logs", style="dotted", constraint="false") >> logs
    service >> Edge(label="ECS metrics", style="dotted", constraint="false") >> dashboard
    alb >> Edge(label="ALB metrics", style="dotted", constraint="false") >> dashboard

print(
    "Generated: "
    + ", ".join(f"{OUT / f'melodex-aws-infrastructure.{ext}'}" for ext in ["png", "pdf", "svg", "dot"])
)
