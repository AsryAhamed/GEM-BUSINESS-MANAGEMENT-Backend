import { supabaseAdmin } from '../config/supabase.js';

export const getAllSales = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('sales')
      .select(`
        *,
        customers (
          id,
          name,
          email,
          phone
        ),
        sale_items (
          id,
          gem_id,
          gem_name,
          quantity,
          unit_price,
          total_price
        )
      `)
      .eq('user_id', req.userId)
      .order('sale_date', { ascending: false });

    if (error) throw error;

    res.json({
      success: true,
      data
    });
  } catch (error) {
    console.error('Get sales error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch sales'
    });
  }
};

export const getSaleById = async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabaseAdmin
      .from('sales')
      .select(`
        *,
        customers (
          id,
          name,
          email,
          phone,
          country
        ),
        sale_items (
          id,
          gem_id,
          gem_name,
          quantity,
          unit_price,
          total_price
        )
      `)
      .eq('id', id)
      .eq('user_id', req.userId)
      .single();

    if (error) throw error;

    if (!data) {
      return res.status(404).json({
        success: false,
        message: 'Sale not found'
      });
    }

    res.json({
      success: true,
      data
    });
  } catch (error) {
    console.error('Get sale error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch sale'
    });
  }
};

export const createSale = async (req, res) => {
  try {
    const { customer_id, currency, items, tax, notes } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Sale must have at least one item'
      });
    }

    // Calculate totals
    const subtotal = items.reduce((sum, item) => sum + parseFloat(item.total_price), 0);
    const taxAmount = tax || 0;
    const total = subtotal + taxAmount;

    // Create sale
    const { data: saleData, error: saleError } = await supabaseAdmin
      .from('sales')
      .insert({
        user_id: req.userId,
        customer_id,
        currency: currency || 'LKR',
        subtotal,
        tax: taxAmount,
        total,
        payment_status: 'Paid',
        notes
      })
      .select()
      .single();

    if (saleError) throw saleError;

    // Create sale items
    const saleItems = items.map(item => ({
      sale_id: saleData.id,
      gem_id: item.gem_id,
      gem_name: item.gem_name,
      quantity: item.quantity || 1,
      unit_price: item.unit_price,
      total_price: item.total_price
    }));

    const { error: itemsError } = await supabaseAdmin
      .from('sale_items')
      .insert(saleItems);

    if (itemsError) throw itemsError;

    // Update gem status to Sold
    const gemIds = items.map(item => item.gem_id).filter(Boolean);
    
    if (gemIds.length > 0) {
      const { error: updateError } = await supabaseAdmin
        .from('gems')
        .update({ status: 'Sold' })
        .in('id', gemIds)
        .eq('user_id', req.userId);

      if (updateError) throw updateError;
    }

    // Fetch complete sale data
    const { data: completeSale, error: fetchError } = await supabaseAdmin
      .from('sales')
      .select(`
        *,
        customers (
          id,
          name,
          email,
          phone,
          country
        ),
        sale_items (
          id,
          gem_id,
          gem_name,
          quantity,
          unit_price,
          total_price
        )
      `)
      .eq('id', saleData.id)
      .single();

    if (fetchError) throw fetchError;

    res.status(201).json({
      success: true,
      data: completeSale
    });
  } catch (error) {
    console.error('Create sale error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create sale'
    });
  }
};

export const updateSale = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };
    delete updateData.id;
    delete updateData.user_id;
    delete updateData.created_at;
    delete updateData.sale_items;

    const { data, error } = await supabaseAdmin
      .from('sales')
      .update(updateData)
      .eq('id', id)
      .eq('user_id', req.userId)
      .select()
      .single();

    if (error) throw error;

    if (!data) {
      return res.status(404).json({
        success: false,
        message: 'Sale not found'
      });
    }

    res.json({
      success: true,
      data
    });
  } catch (error) {
    console.error('Update sale error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update sale'
    });
  }
};

export const deleteSale = async (req, res) => {
  try {
    const { id } = req.params;

    // Get sale items to update gem status back to Available
    const { data: saleData, error: fetchError } = await supabaseAdmin
      .from('sales')
      .select('sale_items(gem_id)')
      .eq('id', id)
      .eq('user_id', req.userId)
      .single();

    if (fetchError) throw fetchError;

    // Update gems back to Available
    if (saleData?.sale_items) {
      const gemIds = saleData.sale_items
        .map(item => item.gem_id)
        .filter(Boolean);

      if (gemIds.length > 0) {
        await supabaseAdmin
          .from('gems')
          .update({ status: 'Available' })
          .in('id', gemIds)
          .eq('user_id', req.userId);
      }
    }

    // Delete sale (cascade will delete sale_items)
    const { error: deleteError } = await supabaseAdmin
      .from('sales')
      .delete()
      .eq('id', id)
      .eq('user_id', req.userId);

    if (deleteError) throw deleteError;

    res.json({
      success: true,
      message: 'Sale deleted successfully'
    });
  } catch (error) {
    console.error('Delete sale error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete sale'
    });
  }
};