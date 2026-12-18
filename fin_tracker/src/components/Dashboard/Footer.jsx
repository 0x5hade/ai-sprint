function Footer() {
  return (
    <footer className="bg-white border-top py-3 mt-auto">
      <div className="container text-center small text-muted">
        &copy; {new Date().getFullYear()} FinTrack &middot; Personal Financial Tracker
      </div>
    </footer>
  );
}

export default Footer;