import { useEffect, useMemo, useState } from "react";
import DeleteTransactionModal from "../components/transactions/DeleteTransactionModal";
import TransactionFilters, { emptyFilters } from "../components/transactions/TransactionFilters";
import TransactionForm from "../components/transactions/TransactionForm";
import TransactionTable from "../components/transactions/TransactionTable";
import {
	addTransaction,
	deleteTransaction,
	getCategories,
	getTransactions,
	updateTransaction,
} from "../services/transactionService";

function Transactions() {
	const [transactions, setTransactions] = useState([]);
	const [categories, setCategories] = useState([]);
	const [showForm, setShowForm] = useState(false);
	const [editing, setEditing] = useState(null);
	const [deleting, setDeleting] = useState(null);
	const [filters, setFilters] = useState(emptyFilters);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");

	const refresh = async () => {
		try {
			setTransactions(await getTransactions());
			setError("");
		} catch (err) {
			setError(err.message);
		}
	};

	useEffect(() => {
		Promise.all([getTransactions(), getCategories()])
			.then(([transactionData, categoryData]) => {
				setTransactions(transactionData);
				setCategories(categoryData);
			})
			.catch((err) => setError(err.message))
			.finally(() => setLoading(false));
	}, []);

	const filtered = useMemo(() => {
		const search = filters.search.trim().toLowerCase();
		return transactions.filter((t) => {
			if (filters.type && t.type !== filters.type) return false;
			if (filters.category_id && t.category_id !== filters.category_id) return false;
			if (filters.from && t.transaction_date < filters.from) return false;
			if (filters.to && t.transaction_date > filters.to) return false;
			if (search) {
				if (!(t.description ?? "").toLowerCase().includes(search)) return false;
			}
			return true;
		});
	}, [transactions, filters]);

	const hasFilters = Object.values(filters).some(Boolean);

	const closeForm = () => {
		setShowForm(false);
		setEditing(null);
	};

	const handleSave = async (values) => {
		// errors are shown by the form
		if (editing) {
			await updateTransaction(editing.id, values);
		} else {
			await addTransaction(values);
		}
		closeForm();
		await refresh();
	};

	const handleDelete = async () => {
		// errors are shown by the modal
		await deleteTransaction(deleting.id);
		setDeleting(null);
		await refresh();
	};

	const startEdit = (transaction) => {
		setShowForm(false);
		setEditing(transaction);
		window.scrollTo({ top: 0, behavior: "smooth" });
	};

	return (
		<div className="container py-4">
			<div className="d-flex justify-content-between align-items-center mb-4">
				<h2 className="fw-bold mb-0">Transactions</h2>
				<button
					className="btn btn-primary"
					onClick={() => {
						setEditing(null);
						setShowForm(true);
					}}>
					<i className="fa-solid fa-plus me-2"></i>Add Transaction
				</button>
			</div>

			{(showForm || editing) && (
				<TransactionForm
					key={editing ? editing.id : "new"}
					categories={categories}
					transaction={editing}
					onSubmit={handleSave}
					onCancel={closeForm}
				/>
			)}

			<TransactionFilters
				filters={filters}
				categories={categories}
				onChange={setFilters}
				onClear={() => setFilters(emptyFilters)}
			/>

			{error && <div className="alert alert-danger">{error}</div>}

			{loading ? (
				<div className="text-center py-5">
					<div className="spinner-border text-primary" role="status">
						<span className="visually-hidden">Loading...</span>
					</div>
				</div>
			) : (
				<TransactionTable
					transactions={filtered}
					emptyMessage={
						hasFilters ? "No transactions match your filters." : "No transactions yet."
					}
					onEdit={startEdit}
					onDelete={setDeleting}
				/>
			)}

			{deleting && (
				<DeleteTransactionModal
					transaction={deleting}
					onConfirm={handleDelete}
					onCancel={() => setDeleting(null)}
				/>
			)}
		</div>
	);
}

export default Transactions;
