import { Component } from 'react';
import { AlertTriangle } from 'lucide-react';

export default class ErrorBoundary extends Component {
  constructor(p) { super(p); this.state = { err: null }; }
  static getDerivedStateFromError(err) { return { err }; }
  componentDidUpdate(prev) { if (this.state.err && prev.resetKey !== this.props.resetKey) this.setState({ err: null }); }
  render() {
    if (!this.state.err) return this.props.children;
    return (
      <div className={this.props.root ? 'err-wrap root' : 'err-wrap'} role="alert">
        <span className="empty-ic"><AlertTriangle size={28} /></span>
        <h2 className="h2">Something went wrong</h2>
        <p className="muted">Your data is safe. Try again or reload the app.</p>
        <div className="err-actions">
          <button type="button" className="btn btn-primary" onClick={() => this.setState({ err: null })}>Try again</button>
          <a className="btn btn-subtle" href="/">Go home</a>
        </div>
      </div>
    );
  }
}
