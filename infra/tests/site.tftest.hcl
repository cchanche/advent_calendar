mock_provider "aws" {
  mock_data "aws_route53_zone" {
    defaults = { name = "example.com." }
  }
}

mock_provider "aws" {
  alias = "us_east_1"
}

variables {
  aws_region       = "eu-west-1"
  domain_name      = "calendar.example.com"
  hosted_zone_id   = "Z123EXAMPLE"
  site_bucket_name = "example-calendar-site-unique-name"
}

run "private_https_site" {
  command = plan

  assert {
    condition     = aws_s3_bucket.site.force_destroy == false && aws_s3_bucket.site.bucket == var.site_bucket_name
    error_message = "The site bucket must not delete its objects on destroy."
  }
  assert {
    condition     = aws_s3_bucket_public_access_block.site.block_public_acls && aws_s3_bucket_public_access_block.site.block_public_policy && aws_s3_bucket_public_access_block.site.ignore_public_acls && aws_s3_bucket_public_access_block.site.restrict_public_buckets
    error_message = "All public bucket access must be blocked."
  }
  assert {
    condition     = aws_cloudfront_origin_access_control.site.signing_behavior == "always" && aws_cloudfront_origin_access_control.site.signing_protocol == "sigv4" && aws_cloudfront_origin_access_control.site.origin_access_control_origin_type == "s3"
    error_message = "The S3 origin must use signed OAC requests."
  }
  assert {
    condition     = aws_cloudfront_distribution.site.enabled && aws_cloudfront_distribution.site.is_ipv6_enabled && aws_cloudfront_distribution.site.default_root_object == "index.html" && contains(aws_cloudfront_distribution.site.aliases, var.domain_name)
    error_message = "The distribution must serve the requested hostname and root index over IPv4 and IPv6."
  }
  assert {
    condition     = aws_cloudfront_distribution.site.default_cache_behavior[0].viewer_protocol_policy == "redirect-to-https" && aws_cloudfront_distribution.site.viewer_certificate[0].minimum_protocol_version == "TLSv1.2_2021" && toset(aws_cloudfront_distribution.site.default_cache_behavior[0].allowed_methods) == toset(["GET", "HEAD"])
    error_message = "The distribution must redirect to HTTPS, use modern TLS, and allow only reads."
  }
  assert {
    condition     = aws_cloudfront_distribution.site.default_cache_behavior[0].cache_policy_id == "4135ea2d-6df8-44a3-9df3-4b5a84be39ad"
    error_message = "CloudFront must use the managed no-cache policy."
  }
  assert {
    condition     = { for response in aws_cloudfront_distribution.site.custom_error_response : response.error_code => response.error_caching_min_ttl } == { "403" = 0, "404" = 0 }
    error_message = "CloudFront must not cache 403 or 404 errors."
  }
  assert {
    condition     = !data.aws_route53_zone.public.private_zone && aws_acm_certificate.site.domain_name == var.domain_name && aws_acm_certificate.site.validation_method == "DNS" && aws_route53_record.certificate.zone_id == var.hosted_zone_id
    error_message = "The certificate must use DNS validation in the selected zone."
  }
  assert {
    condition     = alltrue([for record in aws_route53_record.site : record.name == var.domain_name && record.zone_id == var.hosted_zone_id]) && toset(keys(aws_route53_record.site)) == toset(["A", "AAAA"])
    error_message = "Both site DNS records must alias the distribution in the selected zone."
  }
}

run "reject_zone_arn" {
  command = plan
  variables {
    hosted_zone_id = "arn:aws:route53:::hostedzone/Z123EXAMPLE"
  }
  expect_failures = [var.hosted_zone_id]
}

run "reject_unrelated_domain" {
  command = plan
  variables {
    domain_name = "calendar.other.example"
  }
  expect_failures = [aws_acm_certificate.site]
}

run "reject_wildcard_domain" {
  command = plan
  variables {
    domain_name = "*.example.com"
  }
  expect_failures = [var.domain_name]
}
