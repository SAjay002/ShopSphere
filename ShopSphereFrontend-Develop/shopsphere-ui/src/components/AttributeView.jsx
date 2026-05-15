import PropTypes from 'prop-types';
import ProductAttributeForm from './ProductComponents/SellerProductsDashboard/ProductAttributeForm';
import ProductAttributeTable from './ProductComponents/SellerProductsDashboard/ProductAttributeTable';
import { useProductAttributes } from '../hooks/useProductAttributes';
import { deleteProductAttributeApi } from '../services/attributeApi';
import { toast } from 'react-hot-toast';

const AttributeView = ({ products, onRefresh }) => {
    const attributeForm = useProductAttributes(onRefresh);

    const handleDeleteAttribute = async (attrId) => {
        if (!globalThis.confirm("Delete this specification?")) {
            toast.info("Deletion cancelled");
            return;
        }

        try {
           
            if (attributeForm.editingAttributeId === attrId) {
                attributeForm.handleCancelEdit();
            }

            await deleteProductAttributeApi(attrId);
            toast.success("Specification deleted!");

            if (onRefresh) onRefresh(true); 
            
        } catch (err) {
            console.error("Delete Error:", err);
            toast.error("Failed to delete specification");
        }
    };

    return (
        <div className="p-6 md:p-8 max-w-7xl flex flex-col gap-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* Left Side: The Form (Takes 4 cols) */}
                <div className="lg:col-span-4">
                    <ProductAttributeForm 
                        products={products}
                        {...attributeForm}
                    />
                </div>

                {/* Right Side: The dedicated Attribute Table (Takes 8 cols) */}
                <div className="lg:col-span-8">
                    <ProductAttributeTable 
                        products={products} 
                        onRefresh={onRefresh}
                        onEditInitiate={attributeForm.handleEditInitiate}
                        onDeleteAttribute={handleDeleteAttribute}
                    />
                </div>
            </div>
        </div>
    );
};
AttributeView.propTypes = {
    products: PropTypes.array.isRequired,
    onRefresh: PropTypes.func,
};

export default AttributeView;
