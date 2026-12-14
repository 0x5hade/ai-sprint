import { useEffect, useState } from "react";
import { getTransactions } from "../services/transactionService";

const formatAmount = (amount) =>
	Number(amount).toLocaleString("en-US", {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2,
	});

function Transactions() {
	const [transactions, setTransactions] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");

	useEffect(() => {
		getTransactions()
			.then(setTransactions)
			.catch((err) => setError(err.message))
			.finally(() => setLoading(false));
	}, []);

	const renderContent = () => {
		if (loading) {
			return (
				<div className="text-center py-5">
					<div className="spinner-border text-primary" role="status">
						<span className="visually-hidden">Loading...</span>
					</div>
				</div>
			);
		}

		if (error) {
			return <div className="alert alert-danger">Could not load transactions: {error}</div>;
		}

		if (transactions.length === 0) {
			return <p className="text-muted text-center py-5">No transactions yet.</p>;
		}

		return (
			<div className="card shadow-sm border-0 rounded-3">
				<div className="table-responsive">
					<table className="table table-hover align-middle mb-0">
						<thead>
							<tr>
								<th>Date</th>
								<th>Description</th>
								<th>Category</th>
								<th className="text-end">Amount</th>
							</tr>
						</thead>
						<tbody>
							{transactions.map((t) => (
								<tr key={t.id}>
									<td className="text-nowrap">{t.transaction_date}</td>
									<td>{t.description || "-"}</td>
									<td>{t.categories?.name ?? "Uncategorized"}</td>
									<td
										className={`text-end text-nowrap ${
											t.type === "income" ? "text-success" : "text-danger"
										}`}>
										{t.type === "income" ? "+" : "-"}
										{formatAmount(t.amount)}
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			</div>
		);
	};

	return (
		<div className="container py-4">
			<h2 className="fw-bold mb-4">Transactions</h2>
			{renderContent()}
		</div>
	);
}

export default Transactions;
