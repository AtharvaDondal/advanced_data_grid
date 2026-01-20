"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CellValue,
  Column,
  EditState,
  Row,
  SortState,
  VirtualizationState,
} from ".";
import { generateMockData, sortData } from "./HelperFunc";

const DataGrid: React.FC = () => {
  const ROW_HEIGHT = 40;
  const HEADER_HEIGHT = 44;
  const CONTAINER_HEIGHT = 600;
  const CONTAINER_WIDTH = 1200;
  const OVERSCAN = 5;

  const containerRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [focusedCell, setFocusedCell] = useState<{
    row: number;
    col: number;
  } | null>(null);
  const [editState, setEditState] = useState<EditState | null>(null);
  const [sorts, setSorts] = useState<SortState[]>([]);
  const [columns, setColumns] = useState<Column[]>([
    {
      id: "firstName",
      field: "firstName",
      header: "First Name",
      width: 150,
      pinned: "left",
      sortable: true,
      editable: true,
    },
    {
      id: "lastName",
      field: "lastName",
      header: "Last Name",
      width: 150,
      sortable: true,
      editable: true,
    },
    {
      id: "email",
      field: "email",
      header: "Email",
      width: 250,
      sortable: true,
      editable: true,
    },
    {
      id: "age",
      field: "age",
      header: "Age",
      width: 100,
      sortable: true,
      editable: true,
    },
    {
      id: "salary",
      field: "salary",
      header: "Salary",
      width: 120,
      sortable: true,
      editable: true,
    },
    {
      id: "department",
      field: "department",
      header: "Department",
      width: 150,
      sortable: true,
      editable: true,
    },
    {
      id: "status",
      field: "status",
      header: "Status",
      width: 120,
      sortable: true,
      editable: true,
    },
    {
      id: "joinDate",
      field: "joinDate",
      header: "Join Date",
      width: 150,
      sortable: true,
      editable: true,
    },
  ]);

  const [rawData] = useState<Row[]>(() => generateMockData(50000));
  const [virtualState, setVirtualState] = useState<VirtualizationState>({
    scrollTop: 0,
    scrollLeft: 0,
    startRowIndex: 0,
    endRowIndex: 0,
    startColIndex: 0,
    endColIndex: 0,
  });

  const sortedData = useMemo(() => sortData(rawData, sorts), [rawData, sorts]);

  const visibleColumns = useMemo(
    () => columns.filter((c) => c.visible !== false),
    [columns],
  );
  const pinnedLeftCols = useMemo(
    () => visibleColumns.filter((c) => c.pinned === "left"),
    [visibleColumns],
  );
  const scrollableCols = useMemo(
    () => visibleColumns.filter((c) => !c.pinned),
    [visibleColumns],
  );
  const pinnedRightCols = useMemo(
    () => visibleColumns.filter((c) => c.pinned === "right"),
    [visibleColumns],
  );

  const totalWidth = useMemo(
    () => visibleColumns.reduce((sum, col) => sum + col.width, 0),
    [visibleColumns],
  );
  const totalHeight = sortedData.length * ROW_HEIGHT;

  const pinnedLeftWidth = useMemo(
    () => pinnedLeftCols.reduce((sum, col) => sum + col.width, 0),
    [pinnedLeftCols],
  );
  const scrollableWidth = useMemo(
    () => scrollableCols.reduce((sum, col) => sum + col.width, 0),
    [scrollableCols],
  );

  // Calculating visible range
  const calculatedVirtualState = useMemo(() => {
    const startRow = Math.max(
      0,
      Math.floor(virtualState.scrollTop / ROW_HEIGHT) - OVERSCAN,
    );
    const endRow = Math.min(
      sortedData.length,
      Math.ceil((virtualState.scrollTop + CONTAINER_HEIGHT) / ROW_HEIGHT) +
        OVERSCAN,
    );

    const startCol = scrollableCols.findIndex((col, idx) => {
      const colOffset = scrollableCols
        .slice(0, idx + 1)
        .reduce((sum, c) => sum + c.width, 0);
      return colOffset > virtualState.scrollLeft;
    });

    const endCol = scrollableCols.findIndex((col, idx) => {
      const colOffset = scrollableCols
        .slice(0, idx)
        .reduce((sum, c) => sum + c.width, 0);
      return (
        colOffset > virtualState.scrollLeft + CONTAINER_WIDTH - pinnedLeftWidth
      );
    });

    return {
      startRowIndex: startRow,
      endRowIndex: endRow,
      startColIndex: Math.max(0, startCol - OVERSCAN),
      endColIndex:
        endCol === -1
          ? scrollableCols.length
          : Math.min(scrollableCols.length, endCol + OVERSCAN),
    };
  }, [
    virtualState.scrollTop,
    virtualState.scrollLeft,
    sortedData.length,
    scrollableCols,
    pinnedLeftWidth,
  ]);

  const handleScroll = useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      const target = e.currentTarget;
      setVirtualState((prev) => ({
        ...prev,
        scrollTop: target.scrollTop,
        scrollLeft: target.scrollLeft,
        ...calculatedVirtualState,
      }));
    },
    [calculatedVirtualState],
  );

  const handleSort = useCallback((columnId: string, shiftKey: boolean) => {
    setSorts((prev) => {
      if (!shiftKey) {
        const existing = prev.find((s) => s.columnId === columnId);
        if (!existing) return [{ columnId, direction: "asc" }];
        if (existing.direction === "asc")
          return [{ columnId, direction: "desc" }];
        return [];
      } else {
        const idx = prev.findIndex((s) => s.columnId === columnId);
        if (idx === -1) return [...prev, { columnId, direction: "asc" }];
        const existing = prev[idx];
        if (existing.direction === "asc") {
          const newSorts = [...prev];
          newSorts[idx] = { columnId, direction: "desc" };
          return newSorts;
        }
        return prev.filter((_, i) => i !== idx);
      }
    });
  }, []);

  const handleCellEdit = useCallback(
    (rowId: string, columnId: string, value: CellValue) => {
      const row = sortedData.find((r) => r.id === rowId);
      if (!row) return;

      setEditState({
        rowId,
        columnId,
        value,
        originalValue: row[columnId],
        isValidating: true,
      });

      // Mock async validation
      setTimeout(() => {
        const isValid = Math.random() > 0.1;
        if (isValid) {
          // Apply edit
          const rowIndex = rawData.findIndex((r) => r.id === rowId);
          if (rowIndex !== -1) {
            rawData[rowIndex] = { ...rawData[rowIndex], [columnId]: value };
          }
          setEditState(null);
        } else {
          setEditState((prev) =>
            prev
              ? { ...prev, isValidating: false, error: "Validation failed" }
              : null,
          );
        }
      }, 500);
    },
    [sortedData, rawData],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (!focusedCell) return;

      const { row, col } = focusedCell;
      const totalCols = visibleColumns.length;
      const totalRows = sortedData.length;

      switch (e.key) {
        case "ArrowUp":
          e.preventDefault();
          setFocusedCell({ row: Math.max(0, row - 1), col });
          break;
        case "ArrowDown":
          e.preventDefault();
          setFocusedCell({ row: Math.min(totalRows - 1, row + 1), col });
          break;
        case "ArrowLeft":
          e.preventDefault();
          setFocusedCell({ row, col: Math.max(0, col - 1) });
          break;
        case "ArrowRight":
          e.preventDefault();
          setFocusedCell({ row, col: Math.min(totalCols - 1, col + 1) });
          break;
        case "Home":
          e.preventDefault();
          if (e.ctrlKey) {
            setFocusedCell({ row: 0, col: 0 });
          } else {
            setFocusedCell({ row, col: 0 });
          }
          break;
        case "End":
          e.preventDefault();
          if (e.ctrlKey) {
            setFocusedCell({ row: totalRows - 1, col: totalCols - 1 });
          } else {
            setFocusedCell({ row, col: totalCols - 1 });
          }
          break;
        case "Enter":
          e.preventDefault();
          const column = visibleColumns[col];
          if (column.editable) {
            const rowData = sortedData[row];
            setEditState({
              rowId: rowData.id,
              columnId: column.id,
              value: rowData[column.field],
              originalValue: rowData[column.field],
              isValidating: false,
            });
          }
          break;
      }
    },
    [focusedCell, visibleColumns, sortedData],
  );

  const renderCell = (
    row: Row,
    column: Column,
    rowIndex: number,
    colIndex: number,
  ) => {
    const value = row[column.field];
    const isEditing =
      editState?.rowId === row.id && editState?.columnId === column.id;
    const isFocused =
      focusedCell?.row === rowIndex && focusedCell?.col === colIndex;

    return (
      <div
        key={`${row.id}-${column.id}`}
        role="gridcell"
        aria-colindex={colIndex + 1}
        aria-selected={isFocused}
        tabIndex={isFocused ? 0 : -1}
        className={`flex items-center px-3 border-r border-b border-gray-200 ${isFocused ? "ring-2 ring-blue-500 ring-inset" : ""}`}
        style={{ height: ROW_HEIGHT, width: column.width }}
        onClick={() => setFocusedCell({ row: rowIndex, col: colIndex })}
      >
        {isEditing ? (
          <input
            autoFocus
            type="text"
            value={String(editState.value ?? "")}
            onChange={(e) =>
              setEditState((prev) =>
                prev ? { ...prev, value: e.target.value } : null,
              )
            }
            onBlur={() =>
              editState &&
              handleCellEdit(
                editState.rowId,
                editState.columnId,
                editState.value,
              )
            }
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleCellEdit(
                  editState.rowId,
                  editState.columnId,
                  editState.value,
                );
              } else if (e.key === "Escape") {
                setEditState(null);
              }
            }}
            className="w-full px-1 border border-blue-500 rounded outline-none"
          />
        ) : (
          <span className="truncate text-sm">
            {column.renderer
              ? column.renderer(value, row)
              : String(value ?? "")}
          </span>
        )}
      </div>
    );
  };

  const renderHeader = (column: Column, colIndex: number) => {
    const sortState = sorts.find((s) => s.columnId === column.id);
    const sortIndex = sorts.findIndex((s) => s.columnId === column.id);

    return (
      <div
        key={column.id}
        role="columnheader"
        aria-colindex={colIndex + 1}
        aria-sort={
          sortState
            ? sortState.direction === "asc"
              ? "ascending"
              : "descending"
            : "none"
        }
        className="flex items-center justify-between px-3 border-r border-b-2 border-gray-300 bg-gray-50 font-semibold cursor-pointer hover:bg-gray-100"
        style={{ height: HEADER_HEIGHT, width: column.width }}
        onClick={(e) => column.sortable && handleSort(column.id, e.shiftKey)}
      >
        <span className="truncate text-sm">{column.header}</span>
        {sortState && (
          <span className="ml-2 text-xs">
            {sortState.direction === "asc" ? "↑" : "↓"}
            {sorts.length > 1 && <span className="ml-1">{sortIndex + 1}</span>}
          </span>
        )}
      </div>
    );
  };

  return (
    <div className="p-4 md:p-8 bg-gray-50 min-h-screen flex flex-col items-center">
      <div className="mb-6 w-full max-w-screen-xl px-2">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
          Advanced Data Grid
        </h1>
        <p className="text-sm md:text-base text-gray-600">
          50,000 rows • Virtual scrolling • Multi-sort • In-cell editing • Full
          keyboard navigation
        </p>
      </div>

      <div className="w-full max-w-screen-xl px-2 overflow-x-auto">
        <div
          ref={containerRef}
          role="grid"
          aria-rowcount={sortedData.length + 1}
          aria-colcount={visibleColumns.length}
          tabIndex={0}
          onKeyDown={handleKeyDown}
          className="relative border border-gray-300 rounded-lg shadow-lg bg-white overflow-hidden mx-auto"
          style={{
            width: CONTAINER_WIDTH,
            minWidth: 800,
            height: CONTAINER_HEIGHT,
          }}
        >
          {/* Header */}
          <div
            className="absolute top-0 left-0 right-0 z-30 flex"
            style={{ height: HEADER_HEIGHT }}
          >
            <div className="flex sticky left-0 z-20 bg-white">
              {pinnedLeftCols.map((col, idx) => renderHeader(col, idx))}
            </div>
            <div
              className="flex overflow-hidden"
              style={{ width: scrollableWidth }}
            >
              <div
                className="flex"
                style={{
                  transform: `translateX(-${virtualState.scrollLeft}px)`,
                }}
              >
                {scrollableCols.map((col, idx) =>
                  renderHeader(col, pinnedLeftCols.length + idx),
                )}
              </div>
            </div>
          </div>

          {/* Scrollable content */}
          <div
            ref={scrollContainerRef}
            onScroll={handleScroll}
            className="absolute overflow-auto"
            style={{
              top: HEADER_HEIGHT,
              left: 0,
              right: 0,
              bottom: 0,
            }}
          >
            <div
              style={{
                height: totalHeight,
                width: totalWidth,
                position: "relative",
              }}
            >
              {/* Visible rows */}
              {sortedData
                .slice(virtualState.startRowIndex, virtualState.endRowIndex)
                .map((row, idx) => {
                  const rowIndex = virtualState.startRowIndex + idx;
                  return (
                    <div
                      key={row.id}
                      role="row"
                      aria-rowindex={rowIndex + 2}
                      className="absolute left-0 flex"
                      style={{ top: rowIndex * ROW_HEIGHT, height: ROW_HEIGHT }}
                    >
                      {/* Pinned left */}
                      <div className="flex sticky left-0 z-10 bg-white">
                        {pinnedLeftCols.map((col, colIdx) =>
                          renderCell(row, col, rowIndex, colIdx),
                        )}
                      </div>
                      {/* Scrollable columns */}
                      {scrollableCols.map((col, colIdx) =>
                        renderCell(
                          row,
                          col,
                          rowIndex,
                          pinnedLeftCols.length + colIdx,
                        ),
                      )}
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="mt-4 p-4 bg-white rounded-lg shadow border border-gray-200 w-full max-w-screen-xl mx-2">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <span className="text-gray-600">Total Rows:</span>
            <span className="ml-2 font-semibold">
              {sortedData.length.toLocaleString()}
            </span>
          </div>
          <div>
            <span className="text-gray-600">Visible Rows:</span>
            <span className="ml-2 font-semibold">
              {virtualState.endRowIndex - virtualState.startRowIndex}
            </span>
          </div>
          <div>
            <span className="text-gray-600">Active Sorts:</span>
            <span className="ml-2 font-semibold">{sorts.length}</span>
          </div>
          <div>
            <span className="text-gray-600">Focused Cell:</span>
            <span className="ml-2 font-semibold">
              {focusedCell
                ? `R${focusedCell.row + 1}:C${focusedCell.col + 1}`
                : "None"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DataGrid;
