export const emptyFilters = {
	search: "",
	type: "",
	category_id: "",
	from: "",
	to: "",
};

function TransactionFilters({ filters, categories, onChange, onClear }) {
	const handleChange = (e) => {
		const { name, value } = e.target;
		const next = { ...filters, [name]: value };

		// keep the selected category consistent with the selected type
		if (name === "type" && value) {
			const selected = categories.find((c) => c.id === next.category_id);
			if (selected && selected.type !== value) next.category_id = "";
		}
		onChange(next);
	};

	const visibleCategories = categories.filter((c) => !filters.type || c.type === filters.type);

	return (
		<div className="card shadow-sm border-0 rounded-3 mb-4">
			<div className="card-body">
				<div className="row g-3 align-items-end">
					<div className="col-lg-4">
						<label className="form-label" htmlFor="filter-search">
							Search
						</label>
						<input
							id="filter-search"
							name="search"
							className="form-control"
							placeholder="Search description"
							value={filters.search}
							onChange={handleChange}
						/>
					</div>
					<div className="col-6 col-lg-2">
						<label className="form-label" htmlFor="filter-type">
							Type
						</label>
						<select
							id="filter-type"
							name="type"
							className="form-select"
							value={filters.type}
							onChange={handleChange}>
							<option value="">All</option>
							<option value="income">Income</option>
							<option value="expense">Expense</option>
						</select>
					</div>
					<div className="col-6 col-lg-2">
						<label className="form-label" htmlFor="filter-category">
							Category
						</label>
						<select
							id="filter-category"
							name="category_id"
							className="form-select"
							value={filters.category_id}
							onChange={handleChange}>
							<option value="">All</option>
							{visibleCategories.map((c) => (
								<option key={c.id} value={c.id}>
									{c.name}
								</option>
							))}
						</select>
					</div>
					<div className="col-6 col-lg-2">
						<label className="form-label" htmlFor="filter-from">
							From
						</label>
						<input
							id="filter-from"
							name="from"
							type="date"
							className="form-control"
							value={filters.from}
							onChange={handleChange}
						/>
					</div>
					<div className="col-6 col-lg-2">
						<label className="form-label" htmlFor="filter-to">
							To
						</label>
						<input
							id="filter-to"
							name="to"
							type="date"
							className="form-control"
							value={filters.to}
							onChange={handleChange}
						/>
					</div>
				</div>
				<div className="mt-3 text-end">
					<button type="button" className="btn btn-sm btn-secondary" onClick={onClear}>
						Clear filters
					</button>
				</div>
			</div>
		</div>
	);
}

export default TransactionFilters;
