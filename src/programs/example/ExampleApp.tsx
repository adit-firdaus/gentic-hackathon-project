import { FluentProvider, webLightTheme, Toolbar, ToolbarButton, Button, Input, Checkbox, RadioGroup, Radio, Card, Text, Title3 } from '@fluentui/react-components'
import { useState } from 'react'

export function ExampleApp({ instanceId }: { instanceId: string }) {
  const [text, setText] = useState('')
  
  return (
    <FluentProvider theme={webLightTheme} style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#faf9f8' }}>
      {/* 1. Toolbar */}
      <Toolbar size="small" style={{ padding: '0px 4px', borderBottom: '1px solid #e5e5e5', background: '#f5f6f7', minHeight: '28px' }}>
        <ToolbarButton appearance="subtle" style={{ minWidth: 'auto', padding: '2px 8px', height: '22px', fontSize: '12px' }}>File</ToolbarButton>
        <ToolbarButton appearance="subtle" style={{ minWidth: 'auto', padding: '2px 8px', height: '22px', fontSize: '12px' }}>Edit</ToolbarButton>
        <ToolbarButton appearance="subtle" style={{ minWidth: 'auto', padding: '2px 8px', height: '22px', fontSize: '12px' }}>View</ToolbarButton>
        <ToolbarButton appearance="subtle" style={{ minWidth: 'auto', padding: '2px 8px', height: '22px', fontSize: '12px' }}>Help</ToolbarButton>
      </Toolbar>

      {/* 2. Content Area */}
      <div style={{ flex: 1, overflow: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <Title3>Fluent UI Example</Title3>
        <Text>This is a standard template for building new OS programs using Fluent UI components.</Text>

        <Card style={{ padding: '16px', gap: '12px' }}>
          <Text weight="semibold">Controls</Text>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <Button appearance="primary">Primary Button</Button>
            <Button>Standard Button</Button>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', maxWidth: '300px' }}>
            <Text>Text Input:</Text>
            <Input value={text} onChange={(e, d) => setText(d.value)} placeholder="Type something..." />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <Checkbox label="Check this box" />
            <Checkbox label="Disabled checkbox" disabled />
          </div>

          <RadioGroup defaultValue="option1">
            <Radio value="option1" label="Option 1" />
            <Radio value="option2" label="Option 2" />
          </RadioGroup>
        </Card>
      </div>
    </FluentProvider>
  )
}