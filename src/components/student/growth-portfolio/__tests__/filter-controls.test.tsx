import { render, screen, fireEvent } from '@testing-library/react'
import { FilterControls } from '../filter-controls'
import type { FilterOptions } from '../filter-controls'

describe('FilterControls', () => {
  const mockOnFilterChange = jest.fn()

  beforeEach(() => {
    mockOnFilterChange.mockClear()
  })

  it('renders time period filter buttons', () => {
    render(<FilterControls onFilterChange={mockOnFilterChange} />)
    
    expect(screen.getByText('最近一周')).toBeInTheDocument()
    expect(screen.getByText('最近一月')).toBeInTheDocument()
    expect(screen.getByText('最近一年')).toBeInTheDocument()
    expect(screen.getByText('自定义')).toBeInTheDocument()
  })

  it('calls onFilterChange when period button is clicked', () => {
    render(<FilterControls onFilterChange={mockOnFilterChange} />)
    
    const weekButton = screen.getByText('最近一周')
    fireEvent.click(weekButton)
    
    expect(mockOnFilterChange).toHaveBeenCalledWith({
      period: 'week',
      skillCategory: undefined,
    })
  })

  it('shows custom date inputs when custom period is selected', () => {
    render(<FilterControls onFilterChange={mockOnFilterChange} />)
    
    const customButton = screen.getByText('自定义')
    fireEvent.click(customButton)
    
    const dateInputs = screen.getAllByPlaceholderText(/日期/)
    expect(dateInputs).toHaveLength(2)
    expect(screen.getByText('应用日期范围')).toBeInTheDocument()
  })

  it('applies custom date range when dates are selected', () => {
    render(<FilterControls onFilterChange={mockOnFilterChange} />)
    
    // Click custom button
    const customButton = screen.getByText('自定义')
    fireEvent.click(customButton)
    
    // Set dates
    const dateInputs = screen.getAllByPlaceholderText(/日期/)
    fireEvent.change(dateInputs[0], { target: { value: '2024-01-01' } })
    fireEvent.change(dateInputs[1], { target: { value: '2024-01-31' } })
    
    // Apply
    const applyButton = screen.getByText('应用日期范围')
    fireEvent.click(applyButton)
    
    expect(mockOnFilterChange).toHaveBeenCalledWith({
      period: 'all',
      startDate: '2024-01-01',
      endDate: '2024-01-31',
      skillCategory: undefined,
    })
  })

  it('renders skill category filter when categories are provided', () => {
    const categories = ['发球技术', '击球技术', '步法技术']
    render(<FilterControls onFilterChange={mockOnFilterChange} skillCategories={categories} />)
    
    expect(screen.getByText('技能类别')).toBeInTheDocument()
    
    const select = screen.getByRole('combobox')
    expect(select).toBeInTheDocument()
  })

  it('calls onFilterChange when skill category is changed', () => {
    const categories = ['发球技术', '击球技术', '步法技术']
    render(<FilterControls onFilterChange={mockOnFilterChange} skillCategories={categories} />)
    
    const select = screen.getByRole('combobox')
    fireEvent.change(select, { target: { value: '发球技术' } })
    
    expect(mockOnFilterChange).toHaveBeenCalledWith({
      period: 'month',
      startDate: undefined,
      endDate: undefined,
      skillCategory: '发球技术',
    })
  })

  it('does not render skill category filter when no categories provided', () => {
    render(<FilterControls onFilterChange={mockOnFilterChange} />)
    
    expect(screen.queryByText('技能类别')).not.toBeInTheDocument()
  })

  it('highlights the selected period button', () => {
    render(<FilterControls onFilterChange={mockOnFilterChange} />)
    
    const monthButton = screen.getByText('最近一月')
    expect(monthButton).toHaveClass('bg-blue-600', 'text-white')
    
    const weekButton = screen.getByText('最近一周')
    expect(weekButton).not.toHaveClass('bg-blue-600')
  })

  it('disables apply button when dates are not complete', () => {
    render(<FilterControls onFilterChange={mockOnFilterChange} />)
    
    // Click custom button
    const customButton = screen.getByText('自定义')
    fireEvent.click(customButton)
    
    const applyButton = screen.getByText('应用日期范围')
    expect(applyButton).toBeDisabled()
    
    // Set only start date
    const dateInputs = screen.getAllByPlaceholderText(/日期/)
    fireEvent.change(dateInputs[0], { target: { value: '2024-01-01' } })
    
    expect(applyButton).toBeDisabled()
    
    // Set end date
    fireEvent.change(dateInputs[1], { target: { value: '2024-01-31' } })
    
    expect(applyButton).not.toBeDisabled()
  })

  it('combines period and skill category filters', () => {
    const categories = ['发球技术', '击球技术']
    render(<FilterControls onFilterChange={mockOnFilterChange} skillCategories={categories} />)
    
    // Select skill category
    const select = screen.getByRole('combobox')
    fireEvent.change(select, { target: { value: '发球技术' } })
    
    // Change period
    const weekButton = screen.getByText('最近一周')
    fireEvent.click(weekButton)
    
    expect(mockOnFilterChange).toHaveBeenLastCalledWith({
      period: 'week',
      skillCategory: '发球技术',
    })
  })

  it('filters out "all" category value', () => {
    const categories = ['发球技术', '击球技术']
    render(<FilterControls onFilterChange={mockOnFilterChange} skillCategories={categories} />)
    
    const select = screen.getByRole('combobox')
    
    // Select a specific category
    fireEvent.change(select, { target: { value: '发球技术' } })
    expect(mockOnFilterChange).toHaveBeenCalledWith(
      expect.objectContaining({ skillCategory: '发球技术' })
    )
    
    // Select "all"
    fireEvent.change(select, { target: { value: 'all' } })
    expect(mockOnFilterChange).toHaveBeenCalledWith(
      expect.objectContaining({ skillCategory: undefined })
    )
  })
})
