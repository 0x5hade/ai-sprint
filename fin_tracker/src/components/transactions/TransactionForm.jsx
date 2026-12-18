import { useState } from "react";

const emptyForm = () => ({
	type: "expense",
	category_id: "",
	amount: "",
	transaction_date: new Date().toLocaleDateString("en-CA"), // local YYYY-MM-DD
	description: "",
});

const fromTransaction = (t) => ({
	type: t.type,
	category_id: t.category_id ?? "",
	amount: String(t.amount),
	transaction_date: t.transaction_date,
	description: t.description ?? "",
});

function TransactionForm({ categories, transaction, onSubmit, onCancel }) {
	const [form, setForm] = useState(() =>
		transaction ? fromTransaction(transaction) : emptyForm(),
	);
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState("");

	const handleChange = (e) => {
		const { name, value } = e.target;
		setForm((prev) => {
			const next = { ...prev, [name]: value };

			// a category belongs to one type, so clear it when the type changes
			if (name === "type") next.category_id = "";

			return next;
		});
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		const amount = Number(form.amount);
		if (!(amount > 0)) {
			setError("Enter an amount greater than 0.");
			return;
		}

		setSaving(true);
		setError("");
		try {
			await onSubmit({ ...form, amount: amount, description: form.description.trim() });
		} catch (err) {
			setError(err.message);
			setSaving(false);
		}
	};

	return (
		<form className="card shadow-sm border-0 rounded-3 mb-4" onSubmit={handleSubmit}>
			<div className="card-body">
				{error ? <div className="alert alert-danger">{error}</div> : null}
				<div className="row g-3">
					<div className="col-md-3">
						<label className="form-label" htmlFor="type">
							Type
						</label>
						<select
							id="type"
							name="type"
							className="form-select"
							value={form.type}
							onChange={handleChange}>
							<option value="expense">Expense</option>
							<option value="income">Income</option>
						</select>
					</div>
					<div className="col-md-3">
						<label className="form-label" htmlFor="category_id">
							Category
						</label>
						<select
							id="category_id"
							name="category_id"
							className="form-select"
							value={form.category_id}
							onChange={handleChange}
							required>
							<option value="">Choose...</option>
							{categories
								.filter((c) => c.type === form.type)
								.map((cat) => (
									<option key={cat.id} value={cat.id}>
										{cat.name}
									</option>
								))}
						</select>
					</div>
					<div className="col-md-3">
						<label className="form-label" htmlFor="amount">
							Amount
						</label>
						<input
							id="amount"
							name="amount"
							type="number"
							className="form-control"
							value={form.amount}
							onChange={handleChange}
							required
						/>
					</div>
					<div className="col-md-3">
						<label className="form-label" htmlFor="transaction_date">
							Date
						</label>
						<input
							id="transaction_date"
							name="transaction_date"
							type="date"
							className="form-control"
							value={form.transaction_date}
							onChange={handleChange}
							required
						/>
					</div>
					<div className="col-12">
						<label className="form-label" htmlFor="description">
							Description (optional)
						</label>
						<input
							id="description"
							name="description"
							className="form-control"
							value={form.description}
							onChange={handleChange}
						/>
					</div>
				</div>
				<div className="d-flex justify-content-end gap-2 mt-3">
					<button type="button" className="btn btn-secondary" onClick={onCancel}>
						Cancel
					</button>
					<button type="submit" className="btn btn-primary" disabled={saving}>
						{saving
							? "Saving..."
							: transaction
								? "Update transaction"
								: "Save transaction"}
					</button>
				</div>
			</div>
		</form>
	);
}

export default TransactionForm;
