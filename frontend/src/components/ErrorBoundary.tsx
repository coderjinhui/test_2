import { Component, type ReactNode } from 'react';
import { Button, Result } from 'antd';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('ErrorBoundary caught:', error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ paddingTop: '15vh' }}>
          <Result
            status="error"
            title="页面出错了"
            subTitle={this.state.error?.message || '发生未知错误'}
            extra={[
              <Button
                key="home"
                type="primary"
                onClick={() => {
                  this.handleReset();
                  window.location.href = '/';
                }}
              >
                返回首页
              </Button>,
              <Button key="retry" onClick={this.handleReset}>
                重试
              </Button>,
            ]}
          />
        </div>
      );
    }

    return this.props.children;
  }
}
