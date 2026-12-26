import { lowProfitRow } from './alert-row';
import { alertBlocksOf, firstOfBlocks } from './alert-blocks';
import { LowProfitAlert } from '../../../../core/api/api-models';

const alert = (productId: string, brandExceptionId: string | null): LowProfitAlert => ({
  productId,
  name: `Perfume ${productId}`,
  displayName: `Perfume ${productId}`,
  brandName: brandExceptionId ? 'Rasasi' : 'Lattafa',
  sizeMl: 100,
  gender: 'Men',
  pieceCount: null,
  cost: 600,
  salePrice: 660,
  profit: 60,
  isLowProfit: true,
  appliedRuleType: brandExceptionId ? 'BrandRule' : 'BaseRange',
  appliedRuleId: brandExceptionId,
  review: null,
});

const rowsOf = (...alerts: LowProfitAlert[]) => alerts.map(lowProfitRow);

describe('alert blocks', () => {
  it('names once the brand exception that several alerts share', () => {
    const blocks = alertBlocksOf(rowsOf(alert('1', 'r'), alert('2', null), alert('3', 'r')));

    expect(blocks.map((block) => block.rows.map((row) => row.key.productId))).toEqual([
      ['2'],
      ['1', '3'],
    ]);
    expect(blocks[0]?.group).toBeNull();
    expect(blocks[1]?.group).toEqual({
      brandName: 'Rasasi',
      count: 2,
      action: { label: 'Editar excepción', path: '/admin/precios/excepciones/r' },
    });
  });

  it('makes no group of a brand exception behind a single alert', () => {
    const blocks = alertBlocksOf(rowsOf(alert('1', 'r'), alert('2', null)));

    expect(blocks).toHaveLength(1);
    expect(blocks[0]?.group).toBeNull();
  });

  it('lists only the first alerts, keeping the full count of a group', () => {
    const blocks = alertBlocksOf(
      rowsOf(alert('1', null), alert('2', 'r'), alert('3', 'r'), alert('4', 'r')),
    );

    const first = firstOfBlocks(blocks, 3);

    expect(first.map((block) => block.rows.length)).toEqual([1, 2]);
    expect(first[1]?.group?.count).toBe(3);
    expect(firstOfBlocks(blocks, 1)).toHaveLength(1);
  });
});
