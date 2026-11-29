terraform {
  backend "s3" {
    bucket       = "melodex-terraform-state-681311247029-ap-southeast-2"
    key          = "terraform/state.tfstate"
    region       = "ap-southeast-2"
    encrypt      = true
    use_lockfile = true
  }
}
