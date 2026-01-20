import type { Meta, StoryObj } from '@storybook/react';
import DataGrid from '../components/DataGrid/DataGrid';

const meta: Meta<typeof DataGrid> = {
  title: 'Components/DataGrid',
  component: DataGrid,
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof DataGrid>;

// Story 1: Default with 50k rows
export const Default: Story = {};

// Story 2: Small dataset
export const SmallDataset: Story = {
  render: () => <DataGrid />,
};

// Story 3: With instructions
export const WithInstructions: Story = {
  render: () => (
    <div>
      <div className="p-4 bg-blue-50 border-b border-blue-200">
        <h2 className="text-lg font-bold mb-2">How to Use</h2>
        <ul className="text-sm space-y-1">
          <li>• Click column headers to sort (Shift+Click for multi-sort)</li>
          <li>• Click a cell and press Enter to edit</li>
          <li>• Use arrow keys to navigate</li>
          <li>• Press Escape to cancel editing</li>
        </ul>
      </div>
      <DataGrid />
    </div>
  ),
};