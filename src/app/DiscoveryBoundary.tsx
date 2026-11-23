import { Component, type ReactNode } from "react";

interface BoundaryProps {
  children: ReactNode;
  fallback: ReactNode;
  onFailure: () => void;
}

/** The acknowledgement lives inside this boundary, so failed child renders cannot commit. */
export class DiscoveryBoundary extends Component<BoundaryProps, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFailure();
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
