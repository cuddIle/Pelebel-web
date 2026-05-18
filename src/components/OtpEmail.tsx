interface OTPEmailProps {
	title: string
	description: string
	code: string
}

/**
 * Renders an OTP email as an HTML string
 */
export function renderOTPEmail({ title, description, code }: OTPEmailProps) {
	return `
		<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
			<h2 style="color: #101828;">${title}</h2>
			<p style="color: #475467; font-size: 16px;">${description}</p>
			<div style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 24px; text-align: center; margin: 24px 0;">
				<p style="font-size: 32px; font-weight: 600; letter-spacing: 8px; color: #101828; margin: 0;">${code}</p>
			</div>
			<p style="color: #475467; font-size: 14px;">This code will expire in 5 minutes.</p>
		</div>
	`
}
