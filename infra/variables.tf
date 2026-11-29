variable "aws_region" {
  description = "Region for the site bucket; CloudFront certificates are always in us-east-1."
  type        = string
}

variable "domain_name" {
  description = "Public hostname for the site, without a trailing dot."
  type        = string

  validation {
    condition     = length(var.domain_name) <= 253 && can(regex("^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$", var.domain_name))
    error_message = "domain_name must be a lowercase DNS hostname without a trailing dot or wildcard."
  }
}

variable "hosted_zone_id" {
  description = "Existing public Route 53 hosted zone ID, not its ARN or /hostedzone/ path."
  type        = string

  validation {
    condition     = can(regex("^Z[A-Z0-9]+$", var.hosted_zone_id))
    error_message = "hosted_zone_id must be the Route 53 zone ID, not an ARN or /hostedzone/ path."
  }
}

variable "site_bucket_name" {
  description = "Globally unique S3 bucket name for the site."
  type        = string
}
