import { useState } from "react";

function DeleteTransactionModal({ transaction, onConfirm, onCancel }) {
	const [deleting, setDeleting] = useState(false);
	const [error, setError] = useState("");

	const handleConfirm = async () => {
		setDeleting(true);
		setError("");
		try {
			await onConfirm();
		} catch (err) {
			setError(err.message);
			setDeleting(false);
		}
	};

	return (
		<>
			<div className="modal d-block" tabIndex="-1" role="dialog">
				<div className="modal-dialog modal-dialog-centered">
					<div className="modal-content border-0 rounded-3">
						<div className="modal-header">
							<h5 className="modal-title">Delete transaction</h5>
							<button
								type="button"
								className="btn-close"
								onClick={onCancel}
								aria-label="Close"></button>
						</div>
						<div className="modal-body">
							{error && <div className="alert alert-danger">{error}</div>}
							<p className="mb-0">
								Delete{" "}
								<strong>{transaction.description || "this transaction"}</strong> (
								{transaction.transaction_date})? This cannot be undone.
							</p>
						</div>
						<div className="modal-footer">
							<button className="btn btn-secondary" onClick={onCancel}>
								Cancel
							</button>
							<button
								className="btn btn-danger"
								onClick={handleConfirm}
								disabled={deleting}>
								{deleting ? "Deleting..." : "Delete"}
							</button>
						</div>
					</div>
				</div>
			</div>
			<div className="modal-backdrop show"></div>
		</>
	);
}

export default DeleteTransactionModal;
