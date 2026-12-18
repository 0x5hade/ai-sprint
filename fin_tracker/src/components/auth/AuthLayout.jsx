import { Link } from "react-router-dom";

// The page wrapper shared by Login and Register: centered card with the FinTrack logo.
// "footer" is the small text under the card (for example, a link to the other page).
function AuthLayout({ title, subtitle, footer, children }) {
	return (
		<div className="min-vh-100 bg-light d-flex align-items-center py-5">
			<div className="container">
				<div className="row justify-content-center">
					<div className="col-12 col-sm-10 col-md-7 col-lg-5 col-xl-4">
						<div className="text-center mb-4">
							<Link to="/login" className="fs-3 fw-bold text-primary text-decoration-none">
								<i className="bi bi-wallet2 me-2"></i>FinTrack
							</Link>
						</div>

						<div className="card shadow-sm border-0 rounded-3">
							<div className="card-body p-4">
								<h4 className="fw-bold mb-1">{title}</h4>
								<p className="small text-muted mb-4">{subtitle}</p>
								{children}
							</div>
						</div>

						<p className="text-center small text-muted mt-3 mb-0">{footer}</p>
					</div>
				</div>
			</div>
		</div>
	);
}

export default AuthLayout;
