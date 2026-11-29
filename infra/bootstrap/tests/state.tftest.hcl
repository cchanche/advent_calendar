mock_provider "aws" {}

variables {
  aws_region        = "eu-west-1"
  state_bucket_name = "example-calendar-terraform-state-unique-name"
}

run "private_versioned_state" {
  command = plan

  assert {
    condition     = aws_s3_bucket.state.bucket == var.state_bucket_name && aws_s3_bucket.state.force_destroy == false
    error_message = "The state bucket must not delete its contents on destroy."
  }
  assert {
    condition     = aws_s3_bucket_public_access_block.state.block_public_acls && aws_s3_bucket_public_access_block.state.block_public_policy && aws_s3_bucket_public_access_block.state.ignore_public_acls && aws_s3_bucket_public_access_block.state.restrict_public_buckets
    error_message = "All public state bucket access must be blocked."
  }
  assert {
    condition     = aws_s3_bucket_versioning.state.versioning_configuration[0].status == "Enabled" && one(aws_s3_bucket_server_side_encryption_configuration.state.rule).apply_server_side_encryption_by_default[0].sse_algorithm == "AES256"
    error_message = "The state bucket must use versioning and server-side encryption."
  }
}
