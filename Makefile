include .env.public
-include .env.private
export

include local.mk
include gcp.mk
include db.mk
