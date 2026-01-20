import type { Meta, StoryObj } from '@storybook/react';
import DataGrid from '../../app/components/DataGrid/DataGrid';

const meta: Meta<typeof DataGrid> = {
  title: 'Components/DataGrid',
  component: DataGrid,
  parameters: {
    layout: 'fullscreen',
  },
};

export default meta;
type Story = StoryObj<typeof DataGrid>;

export const Default: Story = {};
