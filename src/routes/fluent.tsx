import { createFileRoute, Link } from '@tanstack/react-router'
import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  Avatar,
  Badge,
  Button,
  Card,
  CardFooter,
  CardHeader,
  Checkbox,
  Divider,
  FluentProvider,
  Input,
  Label,
  ProgressBar,
  Radio,
  RadioGroup,
  Slider,
  Spinner,
  Switch,
  Tab,
  TabList,
  Text,
  Textarea,
  Title1,
  Title2,
  Tooltip,
  teamsDarkTheme,
  teamsLightTheme,
} from '@fluentui/react-components'
import {
  AddRegular,
  ArrowLeftRegular,
  DeleteRegular,
  SaveRegular,
  SettingsRegular,
} from '@fluentui/react-icons'
import { useState } from 'react'

export const Route = createFileRoute('/fluent')({ component: FluentShowcase })

function FluentShowcase() {
  const [isDark, setIsDark] = useState(false)
  const [sliderValue, setSliderValue] = useState(40)
  const [selectedTab, setSelectedTab] = useState('overview')

  return (
    <FluentProvider theme={isDark ? teamsDarkTheme : teamsLightTheme}>
      <div style={{ minHeight: '100vh', padding: '2rem' }}>
        <header
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '2rem',
            gap: '1rem',
            flexWrap: 'wrap',
          }}
        >
          <div>
            <Link to="/" style={{ textDecoration: 'none' }}>
              <Button appearance="subtle" icon={<ArrowLeftRegular />}>
                Home
              </Button>
            </Link>
            <Title1 style={{ marginTop: '0.75rem' }}>Fluent UI Showcase</Title1>
            <Text block style={{ marginTop: '0.5rem' }}>
              A quick tour of common @fluentui/react-components.
            </Text>
          </div>
          <Switch
            checked={isDark}
            label="Dark theme"
            onChange={(_, data) => setIsDark(!!data.checked)}
          />
        </header>

        <TabList
          selectedValue={selectedTab}
          onTabSelect={(_, data) => setSelectedTab(String(data.value))}
          style={{ marginBottom: '1.5rem' }}
        >
          <Tab value="overview">Overview</Tab>
          <Tab value="forms">Forms</Tab>
          <Tab value="feedback">Feedback</Tab>
        </TabList>

        {selectedTab === 'overview' && (
          <div style={{ display: 'grid', gap: '1.5rem' }}>
            <Card>
              <CardHeader
                header={<Title2>Buttons</Title2>}
                description="Primary, secondary, and subtle appearances."
              />
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', padding: '0 1rem 1rem' }}>
                <Button appearance="primary" icon={<SaveRegular />}>
                  Primary
                </Button>
                <Button appearance="secondary" icon={<AddRegular />}>
                  Secondary
                </Button>
                <Button appearance="outline">Outline</Button>
                <Button appearance="subtle" icon={<SettingsRegular />}>
                  Subtle
                </Button>
                <Tooltip content="Delete item" relationship="label">
                  <Button appearance="primary" icon={<DeleteRegular />} />
                </Tooltip>
              </div>
            </Card>

            <Card>
              <CardHeader
                header={<Title2>Badges & Avatars</Title2>}
                description="Status indicators and user identity."
              />
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: '1rem',
                  padding: '0 1rem 1rem',
                }}
              >
                <Badge appearance="filled" color="brand">
                  Brand
                </Badge>
                <Badge appearance="tint" color="success">
                  Success
                </Badge>
                <Badge appearance="outline" color="warning">
                  Warning
                </Badge>
                <Badge appearance="ghost" color="danger">
                  Danger
                </Badge>
                <Avatar name="Jane Doe" color="colorful" />
                <Avatar name="Alex Kim" badge={{ status: 'available' }} />
              </div>
            </Card>

            <Card>
              <CardHeader header={<Title2>Accordion</Title2>} />
              <Accordion collapsible style={{ padding: '0 1rem 1rem' }}>
                <AccordionItem value="1">
                  <AccordionHeader>What is Fluent UI?</AccordionHeader>
                  <AccordionPanel>
                    Fluent UI is Microsoft&apos;s design system for building accessible,
                    consistent web experiences.
                  </AccordionPanel>
                </AccordionItem>
                <AccordionItem value="2">
                  <AccordionHeader>Why v9?</AccordionHeader>
                  <AccordionPanel>
                    React Components v9 is the modern, converged package with improved
                    styling and accessibility.
                  </AccordionPanel>
                </AccordionItem>
              </Accordion>
            </Card>
          </div>
        )}

        {selectedTab === 'forms' && (
          <Card>
            <CardHeader
              header={<Title2>Form controls</Title2>}
              description="Inputs, toggles, and selection components."
            />
            <div
              style={{
                display: 'grid',
                gap: '1.25rem',
                padding: '0 1rem 1rem',
                maxWidth: '32rem',
              }}
            >
              <div>
                <Label htmlFor="name">Name</Label>
                <Input id="name" placeholder="Enter your name" />
              </div>
              <div>
                <Label htmlFor="notes">Notes</Label>
                <Textarea id="notes" placeholder="Add a short note" resize="vertical" />
              </div>
              <Checkbox label="Subscribe to updates" defaultChecked />
              <RadioGroup defaultValue="email">
                <Label>Contact preference</Label>
                <Radio value="email" label="Email" />
                <Radio value="phone" label="Phone" />
              </RadioGroup>
              <div>
                <Label>Volume: {sliderValue}</Label>
                <Slider
                  value={sliderValue}
                  onChange={(_, data) => setSliderValue(data.value)}
                  min={0}
                  max={100}
                />
              </div>
            </div>
            <CardFooter>
              <Button appearance="primary">Submit</Button>
              <Button appearance="secondary">Reset</Button>
            </CardFooter>
          </Card>
        )}

        {selectedTab === 'feedback' && (
          <div style={{ display: 'grid', gap: '1.5rem', maxWidth: '32rem' }}>
            <Card>
              <CardHeader header={<Title2>Progress</Title2>} />
              <div style={{ padding: '0 1rem 1rem' }}>
                <ProgressBar value={0.65} />
              </div>
            </Card>

            <Card>
              <CardHeader header={<Title2>Loading</Title2>} />
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0 1rem 1rem',
                }}
              >
                <Spinner size="tiny" label="Tiny" />
                <Spinner size="small" label="Small" />
                <Spinner size="medium" label="Medium" />
                <Spinner size="large" label="Large" />
              </div>
            </Card>
          </div>
        )}

        <Divider style={{ margin: '2rem 0 1rem' }} />
        <Text size={200} italic>
          Docs:{' '}
          <a href="https://react.fluentui.dev/" target="_blank" rel="noreferrer">
            react.fluentui.dev
          </a>
        </Text>
      </div>
    </FluentProvider>
  )
}
