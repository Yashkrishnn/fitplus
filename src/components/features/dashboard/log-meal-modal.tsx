'use strict';

'use client';

import React, { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { X, Plus, Trash, Search } from 'lucide-react';
import Button from '@/components/ui/button';

interface FoodItem {
  id: string;
  name: string;
  category: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  servingSize: string;
}

interface LoggedItem {
  foodId: string;
  name: string;
  quantity: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  servingSize: string;
}

interface LogMealModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function LogMealModal({ isOpen, onClose }: LogMealModalProps) {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<FoodItem[]>([]);
  const [selectedItems, setSelectedItems] = useState<LoggedItem[]>([]);
  const [notes, setNotes] = useState('');
  const [mealType, setMealType] = useState<'breakfast' | 'lunch' | 'dinner' | 'snack'>('breakfast');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  // Search foods when query changes
  useEffect(() => {
    if (!searchQuery) {
      setSearchResults([]);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      try {
        const res = await fetch(`/api/nutrition/foods?q=${encodeURIComponent(searchQuery)}`);
        if (res.ok) {
          const data = await res.json();
          setSearchResults(data);
        }
      } catch (err) {
        console.error(err);
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  const addFoodItem = (food: FoodItem) => {
    const existing = selectedItems.find((item) => item.foodId === food.id);
    if (existing) {
      // Increment quantity
      setSelectedItems(
        selectedItems.map((item) =>
          item.foodId === food.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      setSelectedItems([
        ...selectedItems,
        {
          foodId: food.id,
          name: food.name,
          quantity: 1,
          calories: food.calories,
          protein: food.protein,
          carbs: food.carbs,
          fat: food.fat,
          servingSize: food.servingSize,
        },
      ]);
    }
    setSearchQuery('');
    setSearchResults([]);
    toast.info(`Added ${food.name} to meal`);
  };

  const removeFoodItem = (foodId: string) => {
    setSelectedItems(selectedItems.filter((item) => item.foodId !== foodId));
  };

  const updateQuantity = (foodId: string, quantity: number) => {
    if (quantity <= 0) return;
    setSelectedItems(
      selectedItems.map((item) =>
        item.foodId === foodId ? { ...item, quantity } : item
      )
    );
  };

  // Computations
  const totalCals = selectedItems.reduce((sum, item) => sum + item.calories * item.quantity, 0);
  const totalProtein = selectedItems.reduce((sum, item) => sum + item.protein * item.quantity, 0);
  const totalCarbs = selectedItems.reduce((sum, item) => sum + item.carbs * item.quantity, 0);
  const totalFat = selectedItems.reduce((sum, item) => sum + item.fat * item.quantity, 0);

  const mutation = useMutation({
    mutationFn: async (data: {
      type: string;
      date: string;
      notes?: string;
      items: { foodId: string; quantity: number }[];
    }) => {
      const res = await fetch('/api/nutrition/meals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const result = await res.json();
        throw new Error((result as { error?: string }).error || 'Failed to log meal');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      queryClient.invalidateQueries({ queryKey: ['meals-list'] });
      toast.success('Meal logged successfully!');
      setSelectedItems([]);
      setNotes('');
      onClose();
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Something went wrong');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedItems.length === 0) {
      toast.error('Please add at least one food item');
      return;
    }

    const payload = {
      type: mealType,
      date,
      notes,
      items: selectedItems.map((i) => ({
        foodId: i.foodId,
        quantity: i.quantity,
      })),
    };

    mutation.mutate(payload);
  };

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" style={{ maxWidth: '640px' }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Log Meal</h2>
          <button
            onClick={onClose}
            style={{ color: 'var(--text-secondary)', cursor: 'pointer' }}
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            {/* Meal Metadata Row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
              <div>
                <label className="input-label" style={{ marginBottom: 'var(--space-2)', display: 'block' }}>Meal Type</label>
                <select
                  value={mealType}
                  onChange={(e) => setMealType(e.target.value as 'breakfast' | 'lunch' | 'dinner' | 'snack')}
                  className="input-field"
                  style={{ width: '100%' }}
                >
                  <option value="breakfast">Breakfast</option>
                  <option value="lunch">Lunch</option>
                  <option value="dinner">Dinner</option>
                  <option value="snack">Snack</option>
                </select>
              </div>

              <div>
                <label className="input-label" style={{ marginBottom: 'var(--space-2)', display: 'block' }}>Date</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="input-field"
                  style={{ width: '100%' }}
                />
              </div>
            </div>

            {/* Food Search Dropdown Input */}
            <div style={{ position: 'relative' }}>
              <label className="input-label" style={{ marginBottom: 'var(--space-2)', display: 'block' }}>Search Food Database</label>
              <div style={{ display: 'flex', alignItems: 'center', position: 'relative' }}>
                <Search size={16} style={{ position: 'absolute', left: '12px', color: 'var(--text-tertiary)' }} />
                <input
                  type="text"
                  placeholder="Type to search (e.g. egg, chicken, salmon...)"
                  className="input-field"
                  style={{ paddingLeft: '36px', width: '100%' }}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              {/* Search Results list */}
              {searchResults.length > 0 && (
                <div
                  className="glass"
                  style={{
                    position: 'absolute',
                    top: '100%',
                    left: 0,
                    right: 0,
                    maxHeight: '200px',
                    overflowY: 'auto',
                    zIndex: 'var(--z-dropdown)',
                    marginTop: '4px',
                    background: 'var(--bg-secondary)',
                    boxShadow: 'var(--shadow-lg)',
                    padding: 'var(--space-1)',
                  } as React.CSSProperties}
                >
                  {searchResults.map((food) => (
                    <div
                      key={food.id}
                      onClick={() => addFoodItem(food)}
                      style={{
                        padding: 'var(--space-2) var(--space-3)',
                        borderRadius: 'var(--border-radius-sm)',
                        cursor: 'pointer',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontSize: 'var(--font-size-xs)',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg-hover)')}
                      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                    >
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{food.name}</div>
                        <div style={{ color: 'var(--text-tertiary)', fontSize: '10px' }}>
                          Serving: {food.servingSize} • {food.category}
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span className="badge badge-primary">{food.calories} kcal</span>
                        <Plus size={14} style={{ color: 'var(--accent-primary)' }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Selected Items List */}
            <div>
              <label className="input-label" style={{ marginBottom: 'var(--space-2)', display: 'block' }}>Meal Items</label>
              {selectedItems.length === 0 ? (
                <div
                  style={{
                    padding: 'var(--space-6)',
                    textAlign: 'center',
                    border: '1px dashed var(--border-color)',
                    borderRadius: 'var(--border-radius-md)',
                    color: 'var(--text-tertiary)',
                    fontSize: 'var(--font-size-sm)',
                  }}
                >
                  No items added yet. Search and add foods above.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                  {selectedItems.map((item) => (
                    <div
                      key={item.foodId}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: 'var(--space-3)',
                        background: 'var(--bg-input)',
                        border: '1px solid var(--border-color)',
                        borderRadius: 'var(--border-radius-md)',
                      }}
                    >
                      <div style={{ flex: 1, minWidth: 0, marginRight: 'var(--space-3)' }}>
                        <div
                          style={{
                            fontWeight: 500,
                            fontSize: 'var(--font-size-sm)',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {item.name}
                        </div>
                        <div style={{ fontSize: '10px', color: 'var(--text-tertiary)' }}>
                          {item.calories} kcal/serving • {item.servingSize}
                        </div>
                      </div>

                      {/* Quantity Selector */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <input
                          type="number"
                          step="0.1"
                          style={{
                            width: '60px',
                            padding: '4px var(--space-2)',
                            background: 'var(--bg-secondary)',
                            border: '1px solid var(--border-color)',
                            borderRadius: 'var(--border-radius-sm)',
                            textAlign: 'center',
                          }}
                          value={item.quantity}
                          onChange={(e) => updateQuantity(item.foodId, Number(e.target.value))}
                        />
                        <button
                          type="button"
                          onClick={() => removeFoodItem(item.foodId)}
                          style={{ color: 'var(--accent-rose)', cursor: 'pointer', padding: '4px' }}
                        >
                          <Trash size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Live Preview Stat Panel */}
            {selectedItems.length > 0 && (
              <div
                style={{
                  background: 'var(--gradient-card)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--border-radius-md)',
                  padding: 'var(--space-4)',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, 1fr)',
                  textAlign: 'center',
                  gap: 'var(--space-2)',
                }}
              >
                <div>
                  <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)' }}>Calories</div>
                  <div style={{ fontSize: 'var(--font-size-lg)', fontWeight: 700, color: 'var(--accent-primary)' }}>
                    {Math.round(totalCals)} kcal
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)' }}>Protein</div>
                  <div style={{ fontSize: 'var(--font-size-lg)', fontWeight: 700, color: 'var(--accent-cyan)' }}>
                    {Math.round(totalProtein)}g
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)' }}>Carbs</div>
                  <div style={{ fontSize: 'var(--font-size-lg)', fontWeight: 700, color: 'var(--accent-amber)' }}>
                    {Math.round(totalCarbs)}g
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)' }}>Fat</div>
                  <div style={{ fontSize: 'var(--font-size-lg)', fontWeight: 700, color: 'var(--accent-rose)' }}>
                    {Math.round(totalFat)}g
                  </div>
                </div>
              </div>
            )}

            <div>
              <label className="input-label" style={{ marginBottom: 'var(--space-2)', display: 'block' }}>Notes (optional)</label>
              <textarea
                placeholder="Write any thoughts, recipes, or notes..."
                className="input-field"
                style={{ width: '100%', height: '80px', resize: 'vertical' }}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>

          <div className="modal-footer">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              disabled={mutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              isLoading={mutation.isPending}
              disabled={selectedItems.length === 0}
            >
              Log Meal
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
