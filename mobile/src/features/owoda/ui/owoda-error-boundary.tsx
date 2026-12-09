import Ionicons from '@expo/vector-icons/Ionicons'
import type { ErrorInfo, ReactNode } from 'react'
import { Component } from 'react'
import { Pressable, Text, View } from 'react-native'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  message: string
}

export class OwodaErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: '',
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'An unexpected screen error occurred.',
    }
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Handled gracefully by branded recovery screen
  }

  private handleReload = () => {
    this.setState({ hasError: false, message: '' })
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children
    }

    return (
      <View
        style={{
          flex: 1,
          backgroundColor: '#F6F7F5',
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: 28,
          gap: 14,
        }}
      >
        <View
          style={{
            width: 56,
            height: 56,
            borderRadius: 28,
            backgroundColor: '#ECFDF5',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons name="refresh-circle-outline" size={32} color="#059669" />
        </View>
        <Text style={{ fontSize: 20, fontWeight: '800', color: '#0F172A', textAlign: 'center' }}>
          Something went wrong
        </Text>
        <Text style={{ fontSize: 13, lineHeight: 20, color: '#64748B', textAlign: 'center' }}>
          Your wallet and funds are safe. Reload Owoda to continue where you left off.
        </Text>
        {this.state.message ? (
          <Text
            numberOfLines={2}
            style={{ fontSize: 11, color: '#94A3B8', textAlign: 'center', fontFamily: 'monospace' }}
          >
            {this.state.message}
          </Text>
        ) : null}
        <Pressable
          onPress={this.handleReload}
          style={{
            marginTop: 6,
            backgroundColor: '#059669',
            paddingHorizontal: 24,
            paddingVertical: 13,
            borderRadius: 14,
          }}
        >
          <Text style={{ fontSize: 14, fontWeight: '700', color: '#FFFFFF' }}>Reload Owoda</Text>
        </Pressable>
      </View>
    )
  }
}
