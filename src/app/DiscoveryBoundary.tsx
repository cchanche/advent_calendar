import { Component, type ReactNode } from "react";

export interface DiscoveryBoundaryProps {
  children: ReactNode;
  fallback: ReactNode;
  onFailure: () => void;
  revision?: number;
  /** Current visit-local presentation identity, including restored readable views. */
  identity?: object | null;
}

/** The acknowledgement lives inside this boundary, so failed child renders cannot commit. */
export class DiscoveryBoundary extends Component<
  DiscoveryBoundaryProps,
  { failed: boolean; revision: number | undefined; identity: object | null | undefined }
> {
  state = { failed: false, revision: this.props.revision, identity: this.props.identity };
  static getDerivedStateFromProps(
    props: DiscoveryBoundaryProps,
    state: { revision: number | undefined; identity: object | null | undefined },
  ) {
    return props.revision === state.revision && props.identity === state.identity
      ? null
      : { failed: false, revision: props.revision, identity: props.identity };
  }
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
