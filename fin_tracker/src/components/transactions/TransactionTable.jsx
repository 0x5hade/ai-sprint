const formatAmount = (amount) =>
	Number(amount).toLocaleString("en-US", {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2,
	});

function TransactionTable({
	transactions,
	onEdit,
	onDelete,
	emptyMessage = "No transactions yet.",
}) {
	if (transactions.length === 0) {
		return <p className="text-muted text-center py-5">{emptyMessage}</p>;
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
							<th className="text-end">Actions</th>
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
								<td className="text-end text-nowrap">
									<button
										className="btn btn-sm btn-outline-primary me-2"
										onClick={() => onEdit(t)}
										aria-label="Edit">
										<i className="fa-solid fa-pen"></i>
									</button>
									<button
										className="btn btn-sm btn-danger"
										onClick={() => onDelete(t)}
										aria-label="Delete">
										<i className="fa-solid fa-trash"></i>
									</button>
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</div>
	);
}

export default TransactionTable;
