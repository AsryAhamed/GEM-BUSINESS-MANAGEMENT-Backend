import { supabaseAdmin } from '../config/supabase.js';

export const getAllGems = async (req, res) => {
  try {
    const { status, gem_type, search } = req.query;
    
    let query = supabaseAdmin
      .from('gems')
      .select('*')
      .eq('user_id', req.userId)
      .order('created_at', { ascending: false });

    if (status) {
      query = query.eq('status', status);
    }

    if (gem_type) {
      query = query.eq('gem_type', gem_type);
    }

    if (search) {
      query = query.or(`name.ilike.%${search}%,color.ilike.%${search}%,origin.ilike.%${search}%`);
    }

    const { data, error } = await query;

    if (error) throw error;

    res.json({
      success: true,
      data
    });
  } catch (error) {
    console.error('Get gems error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch gems'
    });
  }
};

export const getGemById = async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabaseAdmin
      .from('gems')
      .select('*')
      .eq('id', id)
      .eq('user_id', req.userId)
      .single();

    if (error) throw error;

    if (!data) {
      return res.status(404).json({
        success: false,
        message: 'Gem not found'
      });
    }

    res.json({
      success: true,
      data
    });
  } catch (error) {
    console.error('Get gem error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch gem'
    });
  }
};

export const createGem = async (req, res) => {
  try {
    const gemData = {
      ...req.body,
      user_id: req.userId,
      status: 'Available'
    };

    const { data, error } = await supabaseAdmin
      .from('gems')
      .insert(gemData)
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({
      success: true,
      data
    });
  } catch (error) {
    console.error('Create gem error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create gem'
    });
  }
};

export const updateGem = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };
    delete updateData.id;
    delete updateData.user_id;
    delete updateData.created_at;

    const { data, error } = await supabaseAdmin
      .from('gems')
      .update(updateData)
      .eq('id', id)
      .eq('user_id', req.userId)
      .select()
      .single();

    if (error) throw error;

    if (!data) {
      return res.status(404).json({
        success: false,
        message: 'Gem not found'
      });
    }

    res.json({
      success: true,
      data
    });
  } catch (error) {
    console.error('Update gem error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update gem'
    });
  }
};

export const deleteGem = async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabaseAdmin
      .from('gems')
      .delete()
      .eq('id', id)
      .eq('user_id', req.userId);

    if (error) throw error;

    res.json({
      success: true,
      message: 'Gem deleted successfully'
    });
  } catch (error) {
    console.error('Delete gem error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete gem'
    });
  }
};

export const uploadGemImage = async (req, res) => {
  try {
    const { id } = req.params;
    const file = req.body.file;
    const fileName = `${req.userId}/${id}/${Date.now()}_${req.body.fileName}`;

    const { data: uploadData, error: uploadError } = await supabaseAdmin.storage
      .from('gem-images')
      .upload(fileName, file, {
        contentType: req.body.fileType,
        upsert: false
      });

    if (uploadError) throw uploadError;

    const { data: { publicUrl } } = supabaseAdmin.storage
      .from('gem-images')
      .getPublicUrl(fileName);

    const { data, error } = await supabaseAdmin
      .from('gems')
      .update({ image_url: publicUrl })
      .eq('id', id)
      .eq('user_id', req.userId)
      .select()
      .single();

    if (error) throw error;

    res.json({
      success: true,
      data
    });
  } catch (error) {
    console.error('Upload image error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload image'
    });
  }
};